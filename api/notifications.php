<?php
/**
 * API Notifications
 * taskmaster/api/notifications.php
 */

require_once '../includes/config.php';

header('Content-Type: application/json');

if (!isLoggedIn()) {
    echo json_encode(['success' => false, 'message' => 'Non authentifié']);
    exit;
}

$userId = getUserId();
$action = $_GET['action'] ?? '';

$notificationModel = new Notification();

switch ($action) {
    case 'get_unread':
        $notifications = $notificationModel->getUnread($userId);
        echo json_encode(['success' => true, 'notifications' => $notifications]);
        break;
    
    case 'get_all':
        $notifications = $notificationModel->getAll($userId);
        echo json_encode(['success' => true, 'notifications' => $notifications]);
        break;
    
    case 'count_unread':
        $count = $notificationModel->countUnread($userId);
        echo json_encode(['success' => true, 'count' => $count]);
        break;
    
    case 'mark_read':
        $data = json_decode(file_get_contents('php://input'), true);
        $result = $notificationModel->markAsRead($data['id'], $userId);
        echo json_encode($result);
        break;
    
    case 'mark_all_read':
        $result = $notificationModel->markAllAsRead($userId);
        echo json_encode($result);
        break;
    
    case 'check_auto':
        $notificationModel->checkAndCreateAuto($userId);
        echo json_encode(['success' => true]);
        break;
    
    default:
        echo json_encode(['success' => false, 'message' => 'Action non valide']);
}
?>
