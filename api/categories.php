<?php
/**
 * API Categories
 * taskmaster/api/categories.php
 */

require_once '../includes/config.php';

header('Content-Type: application/json');

if (!isLoggedIn()) {
    echo json_encode(['success' => false, 'message' => 'Non authentifié']);
    exit;
}

$userId = getUserId();
$action = $_GET['action'] ?? '';

$categoryModel = new Category();

switch ($action) {
    case 'get_all':
        $categories = $categoryModel->getAllByUser($userId);
        echo json_encode(['success' => true, 'categories' => $categories]);
        break;
    
    case 'create':
        $data = json_decode(file_get_contents('php://input'), true);
        $result = $categoryModel->create($userId, $data['name'], $data['color'] ?? '#3498db', $data['icon'] ?? '📋');
        echo json_encode($result);
        break;
    
    case 'update':
        $data = json_decode(file_get_contents('php://input'), true);
        $result = $categoryModel->update($data['id'], $userId, $data['name'], $data['color'], $data['icon']);
        echo json_encode($result);
        break;
    
    case 'delete':
        $data = json_decode(file_get_contents('php://input'), true);
        $result = $categoryModel->delete($data['id'], $userId);
        echo json_encode($result);
        break;
    
    default:
        echo json_encode(['success' => false, 'message' => 'Action non valide']);
}
?>