/**
 * DATA.JS - Client API pour TaskMaster
 * Configuration et fonctions API
 */

// ========================================
// CONFIGURATION DE BASE
// ========================================

const API_CONFIG = {
    baseURL: 'api/',
    timeout: 10000
};

// ========================================
// FONCTION UTILITAIRE POUR LES REQUÊTES API
// ========================================

async function apiRequest(endpoint, action, method = 'GET', data = null) {
    const url = `${API_CONFIG.baseURL}${endpoint}?action=${action}`;
    
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'same-origin', 
        cache: 'no-cache'
    };
    
    if (data && (method === 'POST' || method === 'PUT' || method === 'DELETE')) {
        options.body = JSON.stringify(data);
    }
    
    try {
        const response = await fetch(url, options);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('API Error:', error);
        return { 
            success: false, 
            message: 'Erreur de connexion au serveur',
            error: error.message 
        };
    }
}

// ========================================
// AUTH API - api/auth.php
// ========================================

const AuthAPI = {
    /**
     * Connexion utilisateur
     */
    async login(email, password) {
        return await apiRequest('auth.php', 'login', 'POST', { 
            email, 
            password 
        });
    },
    
    /**
     * Inscription utilisateur
     */
    async register(username, email, password) {
        return await apiRequest('auth.php', 'register', 'POST', { 
            username, 
            email, 
            password 
        });
    },
    
    /**
     * Déconnexion
     */
    async logout() {
        return await apiRequest('auth.php', 'logout', 'POST');
    },
    
    /**
     * Vérifier si l'utilisateur est connecté
     */
    async check() {
        return await apiRequest('auth.php', 'check', 'GET');
    }
};

// ========================================
// TASKS API - api/tasks.php
// ========================================

const TasksAPI = {
    /**
     * Récupérer toutes les tâches
     */
    async getAll() {
        return await apiRequest('tasks.php', 'get_all', 'GET');
    },
    
    /**
     * Récupérer les statistiques
     */
    async getStats() {
        return await apiRequest('tasks.php', 'get_stats', 'GET');
    },
    
    /**
     * Récupérer les tâches urgentes
     */
    async getUrgent() {
        return await apiRequest('tasks.php', 'get_urgent', 'GET');
    },
    
    /**
     * Créer une nouvelle tâche
     */
    async create(taskData) {
        return await apiRequest('tasks.php', 'create', 'POST', taskData);
    },
    
    /**
     * Mettre à jour une tâche
     */
    async update(id, taskData) {
        return await apiRequest('tasks.php', 'update', 'POST', { 
            id, 
            ...taskData 
        });
    },
    
    /**
     * Supprimer une tâche
     */
    async delete(id) {
        return await apiRequest('tasks.php', 'delete', 'POST', { id });
    },
    
    /**
     * Basculer l'état de complétion d'une tâche
     */
    async toggleComplete(id) {
        return await apiRequest('tasks.php', 'toggle_complete', 'POST', { id });
    }
};

// ========================================
// CATEGORIES API - api/categories.php
// ========================================

const CategoriesAPI = {
    /**
     * Récupérer toutes les catégories
     */
    async getAll() {
        return await apiRequest('categories.php', 'get_all', 'GET');
    },
    
    /**
     * Créer une nouvelle catégorie
     */
    async create(name, color = '#3498db', icon = '📋') {
        return await apiRequest('categories.php', 'create', 'POST', { 
            name, 
            color, 
            icon 
        });
    },
    
    /**
     * Mettre à jour une catégorie
     */
    async update(id, name, color, icon) {
        return await apiRequest('categories.php', 'update', 'POST', { 
            id, 
            name, 
            color, 
            icon 
        });
    },
    
    /**
     * Supprimer une catégorie
     */
    async delete(id) {
        return await apiRequest('categories.php', 'delete', 'POST', { id });
    }
};

// ========================================
// NOTIFICATIONS API - api/notifications.php
// ========================================

const NotificationsAPI = {
    /**
     * Récupérer les notifications non lues
     */
    async getUnread() {
        return await apiRequest('notifications.php', 'get_unread', 'GET');
    },
    
    /**
     * Récupérer toutes les notifications
     */
    async getAll() {
        return await apiRequest('notifications.php', 'get_all', 'GET');
    },
    
    /**
     * Compter les notifications non lues
     */
    async countUnread() {
        return await apiRequest('notifications.php', 'count_unread', 'GET');
    },
    
    /**
     * Marquer une notification comme lue
     */
    async markRead(id) {
        return await apiRequest('notifications.php', 'mark_read', 'POST', { id });
    },
    
    /**
     * Marquer toutes les notifications comme lues
     */
    async markAllRead() {
        return await apiRequest('notifications.php', 'mark_all_read', 'POST');
    },
    
    /**
     * Vérifier et créer les notifications automatiques
     */
    async checkAuto() {
        return await apiRequest('notifications.php', 'check_auto', 'POST');
    }
};