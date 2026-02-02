<?php
/**
 * Configuration principale
 * taskmaster/includes/config.php
 */

// Démarrer la session
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Configuration de la base de données
define('DB_HOST', 'localhost');
define('DB_NAME', 'taskmaster');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_CHARSET', 'utf8mb4');

// Environnement
define('ENVIRONMENT', 'development');

// Configuration de l'application
define('APP_NAME', 'TaskMaster');
define('APP_URL', 'http://localhost/taskmaster');
define('APP_TIMEZONE', 'Africa/Douala');
date_default_timezone_set(APP_TIMEZONE);

// Chemins
define('ROOT_PATH', dirname(__DIR__));
define('INCLUDES_PATH', ROOT_PATH . '/includes');
define('CLASSES_PATH', ROOT_PATH . '/classes');
define('API_PATH', ROOT_PATH . '/api');

// Gestion des erreurs
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Inclure les fichiers nécessaires
require_once __DIR__ . '/functions.php';
require_once __DIR__ . '/database.php';

// Autoloader pour les classes
spl_autoload_register(function ($class) {
    $file = CLASSES_PATH . '/' . $class . '.php';
    if (file_exists($file)) {
        require_once $file;
    }
});
?>