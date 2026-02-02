// ========================================
// UTILS.JS - Fonctions utilitaires
// Gestion des dates, statuts et catégorisation
// ========================================

/**
 * Formater une date au format lisible français
 */
function formatDateTime(dateString) {
    const date = new Date(dateString);
    const options = {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('fr-FR', options);
}

/**
 * Calculer le délai de retard
 */
function calculateDelay(dueDate, now) {
    const diff = now - dueDate;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
        return `${days} jour${days > 1 ? 's' : ''}`;
    } else if (hours > 0) {
        return `${hours} heure${hours > 1 ? 's' : ''}`;
    } else {
        return `${minutes} minute${minutes > 1 ? 's' : ''}`;
    }
}

/**
 * Catégoriser une tâche selon son échéance
 */
function categorizeTask(dueDateString, now) {
    const dueDate = new Date(dueDateString);
    const hoursUntilDue = (dueDate - now) / (1000 * 60 * 60);
    
    if (hoursUntilDue <= 24) {
        return 'ongoing';
    }
    
    return 'upcoming';
}

/**
 * Obtenir le statut complet d'une tâche
 */
function getTaskStatus(task, now) {
    const dueDate = new Date(task.due_date);
    const diffMs = dueDate - now;
    const diffHours = diffMs / (1000 * 60 * 60);
    const diffDays = diffHours / 24;
    const diffMinutes = diffMs / (1000 * 60);
    
    let status = {
        category: 'upcoming',
        isOverdue: false,
        isUrgent: false,
        isSoon: false,
        timeRemaining: '',
        cssClass: '',
        priority: 'normal'
    };
    
    // Tâche terminée
    if (task.is_completed) {
        status.category = 'completed';
        status.cssClass = 'task-completed';
        status.priority = 'completed';
        return status;
    }
    
    // Tâche en retard
    if (diffMs < 0) {
        status.isOverdue = true;
        status.category = 'ongoing';
        status.cssClass = 'task-overdue';
        status.timeRemaining = calculateDelay(dueDate, now);
        status.priority = 'critical';
        return status;
    }
    
    // Moins de 30 minutes
    if (diffMinutes < 30) {
        status.isUrgent = true;
        status.category = 'ongoing';
        status.cssClass = 'task-urgent';
        status.priority = 'urgent';
        const minutes = Math.floor(diffMinutes);
        status.timeRemaining = `dans ${minutes} minute${minutes > 1 ? 's' : ''}`;
        return status;
    }
    
    // Moins d'1 heure
    if (diffHours < 1) {
        status.isUrgent = true;
        status.category = 'ongoing';
        status.cssClass = 'task-urgent';
        status.priority = 'urgent';
        const minutes = Math.floor(diffMinutes);
        status.timeRemaining = `dans ${minutes} minute${minutes > 1 ? 's' : ''}`;
        return status;
    }
    
    // Moins de 3 heures
    if (diffHours < 3) {
        status.isUrgent = true;
        status.category = 'ongoing';
        status.cssClass = 'task-urgent';
        status.priority = 'urgent';
        const hours = Math.floor(diffHours);
        status.timeRemaining = `dans ${hours} heure${hours > 1 ? 's' : ''}`;
        return status;
    }
    
    // Moins de 24 heures (aujourd'hui)
    if (diffHours < 24) {
        status.isSoon = true;
        status.category = 'ongoing';
        status.cssClass = 'task-today';
        status.priority = 'high';
        const hours = Math.floor(diffHours);
        status.timeRemaining = `dans ${hours}h`;
        return status;
    }
    
    // Entre 24h et 48h (demain)
    if (diffHours < 48) {
        status.category = 'upcoming';
        status.cssClass = 'task-tomorrow';
        status.priority = 'medium';
        status.timeRemaining = 'demain';
        return status;
    }
    
    // Entre 2 et 7 jours
    if (diffDays < 7) {
        status.category = 'upcoming';
        status.cssClass = 'task-week';
        status.priority = 'medium';
        const days = Math.floor(diffDays);
        status.timeRemaining = `dans ${days} jour${days > 1 ? 's' : ''}`;
        return status;
    }
    
    // Plus d'une semaine
    status.category = 'upcoming';
    status.cssClass = 'task-future';
    status.priority = 'low';
    const days = Math.floor(diffDays);
    
    if (days < 30) {
        status.timeRemaining = `dans ${days} jours`;
    } else if (days < 365) {
        const weeks = Math.floor(days / 7);
        status.timeRemaining = `dans ${weeks} semaine${weeks > 1 ? 's' : ''}`;
    } else {
        const years = Math.floor(days / 365);
        status.timeRemaining = `dans ${years} an${years > 1 ? 's' : ''}`;
    }
    
    return status;
}

/**
 * Vérifier si une notification doit être envoyée (1h avant)
 */
function shouldSendHourNotification(dueDateString, now) {
    const dueDate = new Date(dueDateString);
    const minutesUntilDue = (dueDate - now) / (1000 * 60);
    
    return minutesUntilDue >= 55 && minutesUntilDue <= 65;
}

/**
 * Vérifier si une notification doit être envoyée (1 jour avant)
 */
function shouldSendDayNotification(dueDateString, now) {
    const dueDate = new Date(dueDateString);
    const hoursUntilDue = (dueDate - now) / (1000 * 60 * 60);
    
    return hoursUntilDue >= 23.5 && hoursUntilDue <= 24.5;
}

/**
 * Obtenir la date système actuelle
 */
function getSystemDateTime() {
    return new Date();
}

/**
 * Formater une date pour l'input datetime-local
 */
function formatDateForInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Vérifier si une tâche est en retard
 */
function isTaskOverdue(dueDateString, isCompleted) {
    if (isCompleted) return false;
    
    const dueDate = new Date(dueDateString);
    const now = getSystemDateTime();
    
    return dueDate < now;
}

/**
 * Trier les tâches par date
 */
function sortTasksByDate(tasksArray) {
    return tasksArray.sort((a, b) => {
        const dateA = new Date(a.due_date);
        const dateB = new Date(b.due_date);
        return dateA - dateB;
    });
}

/**
 * Trier les tâches par priorité
 */
function sortTasksByPriority(tasksArray, now) {
    const priorityOrder = {
        'critical': 1,
        'urgent': 2,
        'high': 3,
        'medium': 4,
        'low': 5,
        'completed': 6
    };
    
    return tasksArray.sort((a, b) => {
        const statusA = getTaskStatus(a, now);
        const statusB = getTaskStatus(b, now);
        return priorityOrder[statusA.priority] - priorityOrder[statusB.priority];
    });
}

/**
 * Obtenir des statistiques sur les tâches
 */
function getTaskStats(tasksArray) {
    const now = getSystemDateTime();
    
    const stats = {
        total: tasksArray.length,
        completed: 0,
        ongoing: 0,
        upcoming: 0,
        overdue: 0,
        urgent: 0,
        today: 0,
        thisWeek: 0,
        completionRate: 0
    };
    
    tasksArray.forEach(task => {
        if (task.is_completed) {
            stats.completed++;
        } else {
            const status = getTaskStatus(task, now);
            
            if (status.category === 'ongoing') {
                stats.ongoing++;
            } else {
                stats.upcoming++;
            }
            
            if (status.isOverdue) stats.overdue++;
            if (status.isUrgent) stats.urgent++;
            if (status.isSoon) stats.today++;
            
            const dueDate = new Date(task.due_date);
            const daysUntil = (dueDate - now) / (1000 * 60 * 60 * 24);
            if (daysUntil <= 7 && daysUntil >= 0) {
                stats.thisWeek++;
            }
        }
    });
    
    stats.completionRate = stats.total > 0 
        ? Math.round((stats.completed / stats.total) * 100) 
        : 0;
    
    return stats;
}

/**
 * Filtrer les tâches par catégorie
 */
function filterTasksByCategory(tasksArray, category) {
    if (category === 'all') return tasksArray;
    
    const now = getSystemDateTime();
    
    return tasksArray.filter(task => {
        if (category === 'completed') {
            return task.is_completed;
        }
        
        if (task.is_completed) return false;
        
        const status = getTaskStatus(task, now);
        return status.category === category;
    });
}

/**
 * Rechercher des tâches par texte
 */
function searchTasks(tasksArray, query) {
    if (!query || query.trim() === '') return tasksArray;
    
    const searchTerm = query.toLowerCase().trim();
    
    return tasksArray.filter(task => {
        return task.title.toLowerCase().includes(searchTerm) ||
               (task.description && task.description.toLowerCase().includes(searchTerm));
    });
}

/**
 * Obtenir les tâches prioritaires
 */
function getPriorityTasks(tasksArray, limit = 5) {
    const now = getSystemDateTime();
    
    return tasksArray
        .filter(task => !task.is_completed)
        .map(task => ({
            ...task,
            status: getTaskStatus(task, now)
        }))
        .filter(task => task.status.isOverdue || task.status.isUrgent)
        .sort((a, b) => {
            if (a.status.isOverdue && !b.status.isOverdue) return -1;
            if (!a.status.isOverdue && b.status.isOverdue) return 1;
            
            return new Date(a.due_date) - new Date(b.due_date);
        })
        .slice(0, limit);
}

/**
 * Formater une durée
 */
function formatDuration(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
        return `${days}j ${hours % 24}h`;
    } else if (hours > 0) {
        return `${hours}h ${minutes % 60}min`;
    } else if (minutes > 0) {
        return `${minutes}min`;
    } else {
        return `${seconds}s`;
    }
}