<?php
/**
 * Classe Notification - Gestion des notifications
 * taskmaster/classes/Notification.php
 */

class Notification {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    /**
     * Créer une notification
     */
    public function create($userId, $taskId, $type, $message) {
        $sql = "INSERT INTO notifications (user_id, task_id, type, message) 
                VALUES (?, ?, ?, ?)";
        
        try {
            $this->db->query($sql, [$userId, $taskId, $type, $message]);
            return ['success' => true];
        } catch (Exception $e) {
            error_log("Erreur création notification : " . $e->getMessage());
            return ['success' => false];
        }
    }
    
    /**
     * Obtenir toutes les notifications non lues
     */
    public function getUnread($userId) {
        $sql = "SELECT n.*, t.title as task_title 
                FROM notifications n 
                LEFT JOIN tasks t ON n.task_id = t.id 
                WHERE n.user_id = ? AND n.is_read = 0 
                ORDER BY n.sent_at DESC";
        
        return $this->db->fetchAll($sql, [$userId]);
    }
    
    /**
     * Obtenir toutes les notifications
     */
    public function getAll($userId, $limit = 50) {
        $sql = "SELECT n.*, t.title as task_title 
                FROM notifications n 
                LEFT JOIN tasks t ON n.task_id = t.id 
                WHERE n.user_id = ? 
                ORDER BY n.sent_at DESC 
                LIMIT ?";
        
        return $this->db->fetchAll($sql, [$userId, $limit]);
    }
    
    /**
     * Marquer une notification comme lue
     */
    public function markAsRead($notificationId, $userId) {
        $sql = "UPDATE notifications 
                SET is_read = 1 
                WHERE id = ? AND user_id = ?";
        
        try {
            $this->db->query($sql, [$notificationId, $userId]);
            return ['success' => true];
        } catch (Exception $e) {
            return ['success' => false];
        }
    }
    
    /**
     * Marquer toutes les notifications comme lues
     */
    public function markAllAsRead($userId) {
        $sql = "UPDATE notifications SET is_read = 1 WHERE user_id = ?";
        
        try {
            $this->db->query($sql, [$userId]);
            return ['success' => true];
        } catch (Exception $e) {
            return ['success' => false];
        }
    }
    
    /**
     * Compter les notifications non lues
     */
    public function countUnread($userId) {
        $sql = "SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0";
        $result = $this->db->fetch($sql, [$userId]);
        return $result['count'] ?? 0;
    }
    
    /**
     * Vérifier et créer les notifications automatiques
     */
    public function checkAndCreateAuto($userId) {
        $taskModel = new Task();
        $tasks = $taskModel->getAllByUser($userId);
        
        foreach ($tasks as $task) {
            if ($task['is_completed']) continue;
            
            $dueDate = strtotime($task['due_date']);
            $now = time();
            $diff = $dueDate - $now;
            
            // En retard
            if ($diff < 0) {
                $this->createIfNotExists($userId, $task['id'], 'overdue', 
                    'Tâche en retard : ' . $task['title']);
            }
            // Dans 1 heure (entre 55 et 65 minutes)
            elseif ($diff > 3300 && $diff < 3900) {
                $this->createIfNotExists($userId, $task['id'], 'reminder_1h', 
                    'Rappel : ' . $task['title'] . ' dans 1 heure');
            }
            // Dans 1 jour (entre 23h30 et 24h30)
            elseif ($diff > 84600 && $diff < 88200) {
                $this->createIfNotExists($userId, $task['id'], 'reminder_1day', 
                    'Rappel : ' . $task['title'] . ' demain');
            }
        }
    }
    
    /**
     * Créer une notification si elle n'existe pas déjà
     */
    private function createIfNotExists($userId, $taskId, $type, $message) {
        $sql = "SELECT id FROM notifications 
                WHERE user_id = ? AND task_id = ? AND type = ? 
                AND DATE(sent_at) = CURDATE()";
        
        $exists = $this->db->fetch($sql, [$userId, $taskId, $type]);
        
        if (!$exists) {
            $this->create($userId, $taskId, $type, $message);
        }
    }
}
?>