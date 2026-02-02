<?php
/**
 * API Authentication
 * taskmaster/api/auth.php
 */

require_once '../includes/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Récupérer l'action
$action = $_GET['action'] ?? '';

// Instancier le modèle User
$userModel = new User();

// Router
switch ($action) {
    case 'login':
        handleLogin($userModel);
        break;
    
    case 'register':
        handleRegister($userModel);
        break;
    
    case 'logout':
        handleLogout($userModel);
        break;
    
    case 'check':
        handleCheck();
        break;
    
    default:
        echo json_encode(['success' => false, 'message' => 'Action non valide']);
}

/**
 * Connexion
 */
function handleLogin($userModel) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $email = $data['email'] ?? '';
    $password = $data['password'] ?? '';
    
    if (empty($email) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'Email et mot de passe requis']);
        return;
    }
    
    $result = $userModel->login($email, $password);
    echo json_encode($result);
}

/**
 * Inscription
 */
function handleRegister($userModel) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $username = $data['username'] ?? '';
    $email = $data['email'] ?? '';
    $password = $data['password'] ?? '';
    
    if (empty($username) || empty($email) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'Tous les champs sont requis']);
        return;
    }
    
    // Valider l'email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['success' => false, 'message' => 'Email invalide']);
        return;
    }
    
    // Valider le mot de passe (minimum 6 caractères)
    if (strlen($password) < 6) {
        echo json_encode(['success' => false, 'message' => 'Le mot de passe doit contenir au moins 6 caractères']);
        return;
    }
    
    $result = $userModel->create($username, $email, $password);
    echo json_encode($result);
}

/**
 * Déconnexion
 */
function handleLogout($userModel) {
    session_destroy();
    echo json_encode(['success' => true]);
}

/**
 * Vérifier si connecté
 */
function handleCheck() {
    if (isLoggedIn()) {
        echo json_encode([
            'success' => true,
            'user' => getCurrentUser()
        ]);
    } else {
        echo json_encode(['success' => false]);
    }
}
?>