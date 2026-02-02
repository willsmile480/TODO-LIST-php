<?php
/**
 * API Tasks
 * taskmaster/api/tasks.php
 */

require_once '../includes/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

// Vérifier si l'utilisateur est connecté
if (!isLoggedIn()) {
    echo json_encode(['success' => false, 'message' => 'Non authentifié']);
    exit;
}

$userId = getUserId();
$action = $_GET['action'] ?? '';

// Instancier le modèle Task
$taskModel = new Task();

// Router
switch ($action) {
    case 'get_all':
        handleGetAll($taskModel, $userId);
        break;
    
    case 'get_stats':
        handleGetStats($taskModel, $userId);
        break;
    
    case 'get_urgent':
        handleGetUrgent($taskModel, $userId);
        break;
    
    case 'create':
        handleCreate($taskModel, $userId);
        break;
    
    case 'update':
        handleUpdate($taskModel, $userId);
        break;
    
    case 'delete':
        handleDelete($taskModel, $userId);
        break;
    
    case 'toggle_complete':
        handleToggleComplete($taskModel, $userId);
        break;
    
    default:
        echo json_encode(['success' => false, 'message' => 'Action non valide']);
}

/**
 * Récupérer toutes les tâches
 */
function handleGetAll($taskModel, $userId) {
    $tasks = $taskModel->getAllByUser($userId);
    echo json_encode(['success' => true, 'tasks' => $tasks]);
}

/**
 * Récupérer les statistiques
 */
function handleGetStats($taskModel, $userId) {
    $stats = $taskModel->getStats($userId);
    echo json_encode(['success' => true, 'stats' => $stats]);
}

/**
 * Récupérer les tâches urgentes
 */
function handleGetUrgent($taskModel, $userId) {
    $tasks = $taskModel->getUrgent($userId);
    echo json_encode(['success' => true, 'tasks' => $tasks]);
}

/**
 * Créer une tâche
 */
function handleCreate($taskModel, $userId) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['title']) || empty($data['due_date'])) {
        echo json_encode(['success' => false, 'message' => 'Titre et date requis']);
        return;
    }
    
    $result = $taskModel->create($userId, $data);
    
    if ($result['success']) {
        // Récupérer la tâche créée
        $task = $taskModel->getById($result['task_id'], $userId);
        $result['task'] = $task;
    }
    
    echo json_encode($result);
}

/**
 * Mettre à jour une tâche
 */
function handleUpdate($taskModel, $userId) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['id'])) {
        echo json_encode(['success' => false, 'message' => 'ID requis']);
        return;
    }
    
    $result = $taskModel->update($data['id'], $userId, $data);
    echo json_encode($result);
}

/**
 * Supprimer une tâche
 */
function handleDelete($taskModel, $userId) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['id'])) {
        echo json_encode(['success' => false, 'message' => 'ID requis']);
        return;
    }
    
    $result = $taskModel->delete($data['id'], $userId);
    echo json_encode($result);
}

/**
 * Marquer comme complétée/non complétée
 */
function handleToggleComplete($taskModel, $userId) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['id'])) {
        echo json_encode(['success' => false, 'message' => 'ID requis']);
        return;
    }
    
    $result = $taskModel->toggleComplete($data['id'], $userId);
    echo json_encode($result);
}
?>