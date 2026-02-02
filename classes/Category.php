<?php
/**
 * Classe Category - Gestion des catégories
 * taskmaster/classes/Category.php
 */

class Category {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    /**
     * Obtenir toutes les catégories d'un utilisateur
     */
    public function getAllByUser($userId) {
        $sql = "SELECT * FROM categories WHERE user_id = ? ORDER BY name ASC";
        return $this->db->fetchAll($sql, [$userId]);
    }
    
    /**
     * Créer une catégorie
     */
    public function create($userId, $name, $color = '#3498db', $icon = '📋') {
        $sql = "INSERT INTO categories (user_id, name, color, icon) VALUES (?, ?, ?, ?)";
        
        try {
            $this->db->query($sql, [$userId, $name, $color, $icon]);
            return ['success' => true, 'category_id' => $this->db->lastInsertId()];
        } catch (Exception $e) {
            return ['success' => false, 'message' => 'Erreur lors de la création'];
        }
    }
    
    /**
     * Mettre à jour une catégorie
     */
    public function update($categoryId, $userId, $name, $color, $icon) {
        $sql = "UPDATE categories SET name = ?, color = ?, icon = ? WHERE id = ? AND user_id = ?";
        
        try {
            $this->db->query($sql, [$name, $color, $icon, $categoryId, $userId]);
            return ['success' => true];
        } catch (Exception $e) {
            return ['success' => false, 'message' => 'Erreur lors de la mise à jour'];
        }
    }
    
    /**
     * Supprimer une catégorie
     */
    public function delete($categoryId, $userId) {
        $sql = "DELETE FROM categories WHERE id = ? AND user_id = ?";
        
        try {
            $this->db->query($sql, [$categoryId, $userId]);
            return ['success' => true];
        } catch (Exception $e) {
            return ['success' => false, 'message' => 'Erreur lors de la suppression'];
        }
    }
    
    /**
     * Obtenir une catégorie par ID
     */
    public function getById($categoryId, $userId) {
        $sql = "SELECT * FROM categories WHERE id = ? AND user_id = ?";
        return $this->db->fetch($sql, [$categoryId, $userId]);
    }
}
?>
