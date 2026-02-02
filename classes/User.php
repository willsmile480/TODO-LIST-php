<?php
/**
 * Classe User - Gestion des utilisateurs
 * taskmaster/classes/User.php
 */

class User {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    /**
     * Créer un nouvel utilisateur
     */
    public function create($username, $email, $password, $firstName = '', $lastName = '') {
        // Vérifier si l'email existe déjà
        if ($this->emailExists($email)) {
            return ['success' => false, 'message' => 'Cet email est déjà utilisé'];
        }
        
        // Vérifier si le username existe déjà
        if ($this->usernameExists($username)) {
            return ['success' => false, 'message' => 'Ce nom d\'utilisateur est déjà pris'];
        }
        
        // Hasher le mot de passe
        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
        
        // Insérer l'utilisateur - CORRIGÉ : utilise password_hash au lieu de password
        $sql = "INSERT INTO users (username, email, password_hash, first_name, last_name, is_active) 
                VALUES (?, ?, ?, ?, ?, 1)";
        
        try {
            $this->db->query($sql, [$username, $email, $hashedPassword, $firstName, $lastName]);
            $userId = $this->db->lastInsertId();
            
            // Créer les catégories par défaut
            $this->createDefaultCategories($userId);
            
            return ['success' => true, 'user_id' => $userId];
        } catch (Exception $e) {
            return ['success' => false, 'message' => 'Erreur lors de la création du compte: ' . $e->getMessage()];
        }
    }
    
    /**
     * Authentifier un utilisateur
     */
    public function login($email, $password) {
        $sql = "SELECT * FROM users WHERE email = ? AND is_active = 1";
        $user = $this->db->fetch($sql, [$email]);
        
        // CORRIGÉ : utilise password_hash au lieu de password
        if ($user && password_verify($password, $user['password_hash'])) {
            // Mettre à jour le dernier login
            $this->updateLastLogin($user['id']);
            
            // Créer la session
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['email'] = $user['email'];
            
            return ['success' => true, 'user' => $user];
        }
        
        return ['success' => false, 'message' => 'Email ou mot de passe incorrect'];
    }
    
    /**
     * Vérifier si l'email existe
     */
    private function emailExists($email) {
        $sql = "SELECT id FROM users WHERE email = ?";
        return $this->db->fetch($sql, [$email]) !== false;
    }
    
    /**
     * Vérifier si le username existe
     */
    private function usernameExists($username) {
        $sql = "SELECT id FROM users WHERE username = ?";
        return $this->db->fetch($sql, [$username]) !== false;
    }
    
    /**
     * Mettre à jour le dernier login
     */
    private function updateLastLogin($userId) {
        $sql = "UPDATE users SET updated_at = NOW() WHERE id = ?";
        $this->db->query($sql, [$userId]);
    }
    
    /**
     * Créer les catégories par défaut
     */
    private function createDefaultCategories($userId) {
        $categories = [
            ['Personnel', '#3498db'],
            ['Travail', '#e74c3c'],
            ['Études', '#f39c12'],
            ['Sport', '#27ae60']
        ];
        
        // Retirer la colonne 'icon' qui n'existe pas dans la table
        $sql = "INSERT INTO categories (user_id, name, color) VALUES (?, ?, ?)";
        
        foreach ($categories as $category) {
            try {
                $this->db->query($sql, [$userId, $category[0], $category[1]]);
            } catch (Exception $e) {
                // Log l'erreur mais continue avec les autres catégories
                error_log("Erreur création catégorie: " . $e->getMessage());
            }
        }
    }
    
    /**
     * Obtenir un utilisateur par ID
     */
    public function getById($userId) {
        $sql = "SELECT id, username, email, first_name, last_name, created_at, updated_at 
                FROM users WHERE id = ?";
        return $this->db->fetch($sql, [$userId]);
    }
    
    /**
     * Déconnecter l'utilisateur
     */
    public function logout() {
        session_destroy();
        header('Location: login.php');
        exit();
    }
}
?>