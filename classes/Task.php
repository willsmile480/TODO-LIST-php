<?php
/**
 * Classe Task - Gestion des tâches
 * taskmaster/classes/Task.php
 */

class Task {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    /**
     * Obtenir toutes les tâches d'un utilisateur
     */
    public function getAllByUser($userId) {
        // CORRIGÉ : Retirer c.icon qui n'existe pas
        $sql = "SELECT t.*, c.name as category_name, c.color as category_color 
                FROM tasks t 
                LEFT JOIN categories c ON t.category_id = c.id 
                WHERE t.user_id = ? 
                ORDER BY t.is_completed ASC, t.due_date ASC";
        
        return $this->db->fetchAll($sql, [$userId]);
    }
    
    /**
     * Créer une nouvelle tâche
     */
    public function create($userId, $data) {
        $sql = "INSERT INTO tasks (user_id, category_id, title, description, due_date, priority) 
                VALUES (?, ?, ?, ?, ?, ?)";
        
        try {
            $this->db->query($sql, [
                $userId,
                $data['category_id'] ?? null,
                $data['title'],
                $data['description'] ?? null,
                $data['due_date'],
                $data['priority'] ?? 'medium'
            ]);
            
            $taskId = $this->db->lastInsertId();
            
            return ['success' => true, 'task_id' => $taskId];
        } catch (Exception $e) {
            error_log("Erreur création tâche : " . $e->getMessage());
            return ['success' => false, 'message' => 'Erreur lors de la création de la tâche: ' . $e->getMessage()];
        }
    }
    
    /**
     * Mettre à jour une tâche
     */
    public function update($taskId, $userId, $data) {
        $sql = "UPDATE tasks 
                SET title = ?, description = ?, due_date = ?, priority = ?, category_id = ?
                WHERE id = ? AND user_id = ?";
        
        try {
            $this->db->query($sql, [
                $data['title'],
                $data['description'] ?? null,
                $data['due_date'],
                $data['priority'] ?? 'medium',
                $data['category_id'] ?? null,
                $taskId,
                $userId
            ]);
            
            return ['success' => true];
        } catch (Exception $e) {
            return ['success' => false, 'message' => 'Erreur lors de la mise à jour: ' . $e->getMessage()];
        }
    }
    
    /**
     * Marquer une tâche comme complétée/non complétée
     */
    public function toggleComplete($taskId, $userId) {
        // Récupérer l'état actuel
        $task = $this->getById($taskId, $userId);
        if (!$task) {
            return ['success' => false, 'message' => 'Tâche non trouvée'];
        }
        
        $newStatus = $task['is_completed'] ? 0 : 1;
        $completedAt = $newStatus ? date('Y-m-d H:i:s') : null;
        
        $sql = "UPDATE tasks 
                SET is_completed = ?, completed_at = ? 
                WHERE id = ? AND user_id = ?";
        
        try {
            $this->db->query($sql, [$newStatus, $completedAt, $taskId, $userId]);
            
            return ['success' => true, 'is_completed' => $newStatus];
        } catch (Exception $e) {
            return ['success' => false, 'message' => 'Erreur lors de la mise à jour: ' . $e->getMessage()];
        }
    }
    
    /**
     * Supprimer une tâche
     */
    public function delete($taskId, $userId) {
        $sql = "DELETE FROM tasks WHERE id = ? AND user_id = ?";
        
        try {
            $this->db->query($sql, [$taskId, $userId]);
            return ['success' => true];
        } catch (Exception $e) {
            return ['success' => false, 'message' => 'Erreur lors de la suppression: ' . $e->getMessage()];
        }
    }
    
    /**
     * Obtenir une tâche par ID
     */
    public function getById($taskId, $userId) {
        $sql = "SELECT * FROM tasks WHERE id = ? AND user_id = ?";
        return $this->db->fetch($sql, [$taskId, $userId]);
    }
    
    /**
     * Obtenir les statistiques des tâches
     */
    public function getStats($userId) {
        $sql = "SELECT 
                    COUNT(*) as total,
                    SUM(CASE WHEN is_completed = 1 THEN 1 ELSE 0 END) as completed,
                    SUM(CASE WHEN is_completed = 0 AND due_date < NOW() THEN 1 ELSE 0 END) as overdue,
                    SUM(CASE WHEN is_completed = 0 AND due_date >= NOW() THEN 1 ELSE 0 END) as pending
                FROM tasks 
                WHERE user_id = ?";
        
        return $this->db->fetch($sql, [$userId]);
    }
    
    /**
     * Obtenir les tâches urgentes
     */
    public function getUrgent($userId, $limit = 5) {
        $sql = "SELECT * FROM tasks 
                WHERE user_id = ? 
                AND is_completed = 0 
                AND due_date BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 24 HOUR)
                ORDER BY due_date ASC 
                LIMIT ?";
        
        return $this->db->fetchAll($sql, [$userId, $limit]);
    }
}
?>