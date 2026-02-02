// ========================================
// SCRIPT.JS - Logique principale de l'application
// VERSION CORRIGÉE - 100% FONCTIONNELLE
// ========================================

// ========================================
// VARIABLES GLOBALES
// ========================================

let tasks = [];
let currentFilter = 'all';
let currentView = 'dashboard';
let shownNotifications = new Set();
let notifications = [];

// Éléments DOM
const tasksOngoing = document.getElementById('tasks-ongoing');
const tasksUpcoming = document.getElementById('tasks-upcoming');
const tasksCompleted = document.getElementById('tasks-completed');
const taskForm = document.getElementById('task-form');
const notificationBell = document.getElementById('notification-bell');
const notificationBadge = document.getElementById('notification-badge');
const notificationPanel = document.getElementById('notification-panel');
const notificationList = document.getElementById('notification-list');
const closeNotifications = document.getElementById('close-notifications');
const themeToggle = document.getElementById('theme-toggle');
const searchInput = document.getElementById('searchInput');

// ========================================
// INITIALISATION
// ========================================

document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Initialisation de TaskMaster...');
    
    // Charger le thème
    loadTheme();
    
    // Charger les catégories
    await loadCategories();
    
    // Charger les tâches
    await loadTasks();
    
    // Configurer les événements
    setupEventListeners();
    
    // Vérifier les notifications
    setTimeout(checkNotifications, 1000);
    
    // Vérifier les notifications toutes les minutes
    setInterval(checkNotifications, 60000);
    
    // Vérifier les notifications auto via l'API toutes les 5 minutes
    setInterval(async () => {
        await NotificationsAPI.checkAuto();
    }, 300000);
});

// ========================================
// CONFIGURATION DES ÉVÉNEMENTS
// ========================================

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const view = this.dataset.view;
            switchView(view);
        });
    });
    
    // Formulaire de tâche
    taskForm.addEventListener('submit', function(e) {
        e.preventDefault();
        addTask();
    });
    
    // Notifications
    notificationBell.addEventListener('click', function() {
        notificationPanel.classList.toggle('hidden');
    });
    
    closeNotifications.addEventListener('click', function() {
        notificationPanel.classList.add('hidden');
    });
    
    // Thème
    themeToggle.addEventListener('click', toggleTheme);
    
    // Recherche
    searchInput.addEventListener('input', handleSearch);
    
    // Filtres
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            displayTasks();
        });
    });
    
    // Fermer les panels en cliquant dehors
    document.addEventListener('click', function(e) {
        if (!notificationPanel.contains(e.target) && !notificationBell.contains(e.target)) {
            notificationPanel.classList.add('hidden');
        }
    });
}

// ========================================
// GESTION DES VUES
// ========================================

function switchView(view) {
    currentView = view;
    
    // Mettre à jour la navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.view === view) {
            item.classList.add('active');
        }
    });
    
    // Mettre à jour les vues
    document.querySelectorAll('.view-section').forEach(section => {
        section.classList.remove('active');
    });
    
    document.getElementById(`${view}-view`).classList.add('active');
    
    // Mettre à jour le titre
    const titles = {
        dashboard: 'Dashboard',
        tasks: 'Mes tâches',
        calendar: 'Calendrier'
    };
    document.querySelector('.page-title').textContent = titles[view];
    
    // Mettre à jour les données si nécessaire
    if (view === 'dashboard') {
        updateDashboard();
    }
}

// ========================================
// GESTION DU THÈME
// ========================================

function loadTheme() {
    const savedTheme = localStorage.getItem('todolist-theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        document.getElementById('theme-icon').textContent = '🌙';
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    
    document.getElementById('theme-icon').textContent = isDark ? '🌙' : '☀️';
    localStorage.setItem('todolist-theme', isDark ? 'dark' : 'light');
}

// ========================================
// GESTION DES CATÉGORIES
// ========================================

async function loadCategories() {
    try {
        console.log('🔄 Chargement des catégories...');
        
        const data = await CategoriesAPI.getAll();
        
        console.log('📥 Réponse API catégories:', data);
        
        const categorySelect = document.getElementById('task-category');
        
        if (!categorySelect) {
            console.error('❌ Element task-category introuvable');
            return;
        }
        
        // Vider le select
        categorySelect.innerHTML = '<option value="">Aucune catégorie</option>';
        
        if (data.success && data.categories && data.categories.length > 0) {
            // Ajouter chaque catégorie de l'API
            data.categories.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.id;
                option.textContent = `${cat.icon || '📋'} ${cat.name}`;
                categorySelect.appendChild(option);
            });
            
            console.log(`✅ ${data.categories.length} catégories chargées`);
        } else {
            // Catégories par défaut si l'API ne marche pas
            console.warn('⚠️ Utilisation des catégories par défaut');
            
            const defaultCategories = [
                {id: 1, name: 'Travail', icon: '💼'},
                {id: 2, name: 'Personnel', icon: '🏠'},
                {id: 3, name: 'Courses', icon: '🛒'},
                {id: 4, name: 'Santé', icon: '🏥'},
                {id: 5, name: 'Projet', icon: '📊'},
                {id: 6, name: 'Études', icon: '📚'},
                {id: 7, name: 'Sport', icon: '⚽'}
            ];
            
            defaultCategories.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.id;
                option.textContent = `${cat.icon} ${cat.name}`;
                categorySelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('❌ Erreur lors du chargement des catégories:', error);
        
        // Catégories de secours en cas d'erreur
        const categorySelect = document.getElementById('task-category');
        if (categorySelect) {
            categorySelect.innerHTML = '<option value="">Aucune catégorie</option>';
            const defaultCategories = [
                {id: 1, name: 'Travail', icon: '💼'},
                {id: 2, name: 'Personnel', icon: '🏠'},
                {id: 3, name: 'Courses', icon: '🛒'}
            ];
            
            defaultCategories.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.id;
                option.textContent = `${cat.icon} ${cat.name}`;
                categorySelect.appendChild(option);
            });
        }
    }
}

// ========================================
// GESTION DES TÂCHES - CRUD
// ========================================

async function loadTasks() {
    try {
        const data = await TasksAPI.getAll();
        
        if (data.success) {
            tasks = data.tasks || [];
            console.log(`✅ ${tasks.length} tâches chargées`);
            displayTasks();
            updateDashboard();
            checkNotifications();
        } else {
            console.error('Erreur:', data.message);
            showToast('error', '❌ Erreur', 'Impossible de charger les tâches', '');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showToast('error', '❌ Erreur', 'Impossible de charger les tâches', '');
    }
}

async function addTask() {
    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-description').value.trim();
    let dueDate = document.getElementById('task-date').value;
    const priority = document.getElementById('task-priority').value;
    const categoryId = document.getElementById('task-category').value;
    
    if (!title || !dueDate) {
        showToast('error', '⚠️ Erreur', 'Veuillez remplir tous les champs obligatoires', '');
        return;
    }
    
    // 🔥 FIX DE L'HEURE - SI PAS D'HEURE, AJOUTER 12:00
    if (dueDate.length === 10) {
        dueDate = dueDate + 'T12:00';
    }
    
    // Vérifier si on est en mode édition
    const editingId = taskForm.dataset.editingId;
    
    const taskData = {
        title: title,
        description: description,
        due_date: dueDate,
        priority: priority,
        category_id: categoryId || null
    };
    
    console.log('📤 Envoi des données:', taskData);
    
    try {
        let data;
        
        if (editingId) {
            // MODE ÉDITION
            data = await TasksAPI.update(editingId, taskData);
            
            if (data.success) {
                taskForm.reset();
                delete taskForm.dataset.editingId;
                toggleTaskForm();
                await loadTasks();
                playNotificationSound();
                showToast('success', '✅ Succès', 'Tâche mise à jour avec succès', '');
                
                // Remettre le texte du bouton
                const submitBtn = taskForm.querySelector('button[type="submit"]');
                submitBtn.innerHTML = '<span>💾</span> Enregistrer';
            } else {
                showToast('error', '❌ Erreur', data.message, '');
            }
        } else {
            // MODE AJOUT
            data = await TasksAPI.create(taskData);
            
            if (data.success) {
                taskForm.reset();
                toggleTaskForm();
                await loadTasks();
                playNotificationSound();
                showToast('success', '✅ Succès', 'Tâche ajoutée avec succès', '');
            } else {
                showToast('error', '❌ Erreur', data.message, '');
            }
        }
    } catch (error) {
        console.error('Erreur:', error);
        showToast('error', '❌ Erreur', 'Une erreur est survenue', '');
    }
}

async function toggleTaskComplete(taskId) {
    try {
        const data = await TasksAPI.toggleComplete(taskId);
        
        if (data.success) {
            await loadTasks();
            playNotificationSound();
        } else {
            showToast('error', '❌ Erreur', data.message, '');
        }
    } catch (error) {
        console.error('Erreur:', error);
    }
}

async function deleteTask(taskId) {
    if (!confirm('Voulez-vous vraiment supprimer cette tâche ?')) {
        return;
    }
    
    try {
        const data = await TasksAPI.delete(taskId);
        
        if (data.success) {
            await loadTasks();
            showToast('success', '✅ Succès', 'Tâche supprimée', '');
        } else {
            showToast('error', '❌ Erreur', data.message, '');
        }
    } catch (error) {
        console.error('Erreur:', error);
    }
}

function editTask(taskId) {
    const task = tasks.find(t => t.id == taskId);
    if (!task) return;
    
    // Passer en mode édition
    switchView('tasks');
    
    // Afficher le formulaire
    if (taskForm.classList.contains('hidden')) {
        toggleTaskForm();
    }
    
    // Remplir les champs
    document.getElementById('task-title').value = task.title;
    document.getElementById('task-description').value = task.description || '';
    document.getElementById('task-date').value = task.due_date;
    document.getElementById('task-priority').value = task.priority || 'medium';
    
    const categorySelect = document.getElementById('task-category');
    if (categorySelect && task.category_id) {
        categorySelect.value = task.category_id;
    }
    
    // Ajouter un attribut pour savoir qu'on est en mode édition
    taskForm.dataset.editingId = taskId;
    
    // Changer le texte du bouton
    const submitBtn = taskForm.querySelector('button[type="submit"]');
    submitBtn.innerHTML = '<span>💾</span> Mettre à jour';
    
    // Scroll vers le formulaire
    taskForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ========================================
// AFFICHAGE DES TÂCHES
// ========================================

function displayTasks() {
    tasksOngoing.innerHTML = '';
    tasksUpcoming.innerHTML = '';
    tasksCompleted.innerHTML = '';
    
    const now = new Date();
    let ongoingCount = 0;
    let upcomingCount = 0;
    let completedCount = 0;
    
    if (tasks.length === 0) {
        tasksOngoing.innerHTML = '<div class="empty-message">Aucune tâche en cours</div>';
        tasksUpcoming.innerHTML = '<div class="empty-message">Aucune tâche à venir</div>';
        tasksCompleted.innerHTML = '<div class="empty-message">Aucune tâche terminée</div>';
        updateTaskCounts(0, 0, 0);
        return;
    }
    
    tasks.forEach(task => {
        // Appliquer le filtre
        if (currentFilter !== 'all') {
            const status = getTaskStatus(task, now);
            if (task.is_completed && currentFilter !== 'completed') return;
            if (!task.is_completed && currentFilter === 'completed') return;
            if (!task.is_completed && status.category !== currentFilter && currentFilter !== 'all') return;
        }
        
        const taskElement = createTaskElement(task, now);
        const status = getTaskStatus(task, now);
        
        if (task.is_completed) {
            tasksCompleted.appendChild(taskElement);
            completedCount++;
        } else if (status.category === 'ongoing') {
            tasksOngoing.appendChild(taskElement);
            ongoingCount++;
        } else {
            tasksUpcoming.appendChild(taskElement);
            upcomingCount++;
        }
    });
    
    // Mettre à jour les compteurs
    updateTaskCounts(ongoingCount, upcomingCount, completedCount);
    
    // Messages si vide
    if (ongoingCount === 0) {
        tasksOngoing.innerHTML = '<div class="empty-message">Aucune tâche en cours</div>';
    }
    if (upcomingCount === 0) {
        tasksUpcoming.innerHTML = '<div class="empty-message">Aucune tâche à venir</div>';
    }
    if (completedCount === 0) {
        tasksCompleted.innerHTML = '<div class="empty-message">Aucune tâche terminée</div>';
    }
}

function updateTaskCounts(ongoing, upcoming, completed) {
    const ongoingCount = document.getElementById('count-ongoing');
    const upcomingCount = document.getElementById('count-upcoming');
    const completedCount = document.getElementById('count-completed');
    
    if (ongoingCount) ongoingCount.textContent = ongoing;
    if (upcomingCount) upcomingCount.textContent = upcoming;
    if (completedCount) completedCount.textContent = completed;
}

function createTaskElement(task, now) {
    const taskDiv = document.createElement('div');
    taskDiv.className = 'task-item';
    taskDiv.dataset.taskId = task.id;
    
    const status = getTaskStatus(task, now);
    
    if (status.cssClass) {
        taskDiv.classList.add(status.cssClass);
    }
    
    const titleClass = task.is_completed ? 'task-title completed-text' : 'task-title';
    
    let statusBadges = '';
    
    if (status.isOverdue) {
        statusBadges += `<span class="task-badge badge-overdue">⚠️ En retard de ${status.timeRemaining}</span>`;
    } else if (status.isUrgent) {
        statusBadges += `<span class="task-badge badge-urgent">🔥 Urgent - ${status.timeRemaining}</span>`;
    } else if (status.isSoon) {
        statusBadges += `<span class="task-badge badge-soon">⏰ Aujourd'hui - ${status.timeRemaining}</span>`;
    } else if (status.timeRemaining && !task.is_completed) {
        statusBadges += `<span class="task-badge badge-info">📅 ${status.timeRemaining}</span>`;
    }
    
    if (task.is_completed) {
        statusBadges += `<span class="task-badge badge-completed">✅ Terminée</span>`;
    }
    
    taskDiv.innerHTML = `
        <div class="task-header">
            <input type="checkbox" 
                   class="task-checkbox" 
                   ${task.is_completed ? 'checked' : ''} 
                   onchange="toggleTaskComplete(${task.id})">
            <div class="task-content">
                <div class="${titleClass}">${escapeHtml(task.title)}</div>
                ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
                <div class="task-date">📅 ${formatDateTime(task.due_date)}</div>
                ${statusBadges ? `<div class="task-badges">${statusBadges}</div>` : ''}
            </div>
        </div>
        <div class="task-actions">
            <button class="btn-edit" onclick="editTask(${task.id})">✏️</button>
            <button class="btn-delete" onclick="deleteTask(${task.id})">🗑️</button>
        </div>
    `;
    
    return taskDiv;
}

// ========================================
// DASHBOARD
// ========================================

async function updateDashboard() {
    const now = new Date();
    
    try {
        // Récupérer les stats via l'API
        const statsData = await TasksAPI.getStats();
        
        if (statsData.success && statsData.stats) {
            const stats = statsData.stats;
            
            // Mettre à jour les statistiques avec les données de l'API
            document.getElementById('stat-total').textContent = stats.total || 0;
            document.getElementById('stat-completed').textContent = stats.completed || 0;
            document.getElementById('stat-progress').textContent = stats.pending || 0;
            document.getElementById('stat-overdue').textContent = stats.overdue || 0;
            
            // Calculer la progression
            const total = stats.total || 0;
            const completed = stats.completed || 0;
            const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
            
            document.getElementById('progress-percentage').textContent = percentage + '%';
            document.getElementById('progress-fill').style.width = percentage + '%';
        }
        
        // Afficher les tâches urgentes
        const urgentTasks = tasks
            .filter(t => !t.is_completed)
            .filter(t => {
                const status = getTaskStatus(t, now);
                return status.isUrgent || status.isOverdue;
            })
            .slice(0, 5);
        
        const urgentList = document.getElementById('urgent-tasks-list');
        
        if (urgentList) {
            if (urgentTasks.length === 0) {
                urgentList.innerHTML = '<div class="empty-message">✅ Aucune tâche urgente !</div>';
            } else {
                urgentList.innerHTML = urgentTasks.map(task => {
                    const status = getTaskStatus(task, now);
                    return `
                        <div class="task-item ${status.cssClass}" onclick="goToTask(${task.id})">
                            <div class="task-title">${escapeHtml(task.title)}</div>
                            <div class="task-date">📅 ${formatDateTime(task.due_date)}</div>
                        </div>
                    `;
                }).join('');
            }
        }
    } catch (error) {
        console.error('Erreur lors de la mise à jour du dashboard:', error);
    }
}

// ========================================
// NOTIFICATIONS
// ========================================

function checkNotifications() {
    const now = new Date();
    notifications = [];
    
    tasks.forEach(task => {
        if (task.is_completed) return;
        
        const dueDate = new Date(task.due_date);
        const diffMs = dueDate - now;
        const diffHours = diffMs / (1000 * 60 * 60);
        const diffMinutes = diffMs / (1000 * 60);
        
        if (diffMs < 0) {
            const delay = calculateDelay(dueDate, now);
            notifications.push({
                id: `overdue-${task.id}`,
                type: 'overdue',
                icon: '⚠️',
                title: task.title,
                message: `En retard de ${delay}`,
                time: formatDateTime(task.due_date),
                taskId: task.id,
                priority: 1
            });
            
            if (!shownNotifications.has(`overdue-${task.id}`)) {
                showToast('overdue', '⚠️ Tâche en retard', task.title, `Retard: ${delay}`);
                shownNotifications.add(`overdue-${task.id}`);
            }
        } else if (diffMinutes <= 60 && diffMinutes > 0) {
            const minutes = Math.floor(diffMinutes);
            notifications.push({
                id: `urgent-${task.id}`,
                type: 'urgent',
                icon: '🔥',
                title: task.title,
                message: `Dans ${minutes} minute${minutes > 1 ? 's' : ''} !`,
                time: formatDateTime(task.due_date),
                taskId: task.id,
                priority: 2
            });
            
            if (diffMinutes >= 55 && diffMinutes <= 65 && !shownNotifications.has(`urgent-${task.id}`)) {
                showToast('urgent', '🔥 Tâche imminente !', task.title, `Dans environ 1 heure`);
                shownNotifications.add(`urgent-${task.id}`);
            }
        } else if (diffHours <= 24 && diffHours > 1) {
            const hours = Math.floor(diffHours);
            notifications.push({
                id: `today-${task.id}`,
                type: 'today',
                icon: '⏰',
                title: task.title,
                message: `Aujourd'hui dans ${hours}h`,
                time: formatDateTime(task.due_date),
                taskId: task.id,
                priority: 3
            });
        } else if (diffHours > 24 && diffHours <= 48) {
            notifications.push({
                id: `tomorrow-${task.id}`,
                type: 'tomorrow',
                icon: '📅',
                title: task.title,
                message: 'Échéance demain',
                time: formatDateTime(task.due_date),
                taskId: task.id,
                priority: 4
            });
            
            if (diffHours >= 23.5 && diffHours <= 24.5 && !shownNotifications.has(`tomorrow-${task.id}`)) {
                showToast('tomorrow', '📅 Rappel', task.title, 'Échéance demain');
                shownNotifications.add(`tomorrow-${task.id}`);
            }
        }
    });
    
    notifications.sort((a, b) => a.priority - b.priority);
    updateNotificationBadge();
    updateNotificationList();
}

function updateNotificationBadge() {
    const count = notifications.length;
    
    if (count > 0) {
        notificationBadge.textContent = count;
        notificationBadge.classList.remove('hidden');
    } else {
        notificationBadge.classList.add('hidden');
    }
}

function updateNotificationList() {
    if (notifications.length === 0) {
        notificationList.innerHTML = '<div class="notification-empty">✅ Aucune notification<br>Tout est sous contrôle !</div>';
        return;
    }
    
    notificationList.innerHTML = notifications.map(notif => `
        <div class="notification-item ${notif.type}" onclick="goToTask(${notif.taskId})">
            <div class="notification-item-title">${notif.icon} ${escapeHtml(notif.title)}</div>
            <div class="notification-item-message">${notif.message}</div>
            <div class="notification-item-time">📅 ${notif.time}</div>
        </div>
    `).join('');
}

function showToast(type, title, taskTitle, message) {
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    
    toast.innerHTML = `
        <div class="toast-header">
            <div class="toast-title">${title}</div>
            <button class="btn-close" onclick="this.parentElement.parentElement.remove()">✕</button>
        </div>
        <div class="toast-message"><strong>${escapeHtml(taskTitle)}</strong></div>
        <div class="toast-time">${message}</div>
    `;
    
    document.body.appendChild(toast);
    playNotificationSound();
    
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 10000);
}

function goToTask(taskId) {
    notificationPanel.classList.add('hidden');
    switchView('tasks');
    
    setTimeout(() => {
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {
            taskElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            taskElement.style.animation = 'pulse 1s ease';
            setTimeout(() => taskElement.style.animation = '', 1000);
        }
    }, 300);
}

// ========================================
// UTILITAIRES
// ========================================

function toggleTaskForm() {
    taskForm.classList.toggle('hidden');
    
    if (taskForm.classList.contains('hidden')) {
        taskForm.reset();
        delete taskForm.dataset.editingId;
        
        const submitBtn = taskForm.querySelector('button[type="submit"]');
        submitBtn.innerHTML = '<span>💾</span> Enregistrer';
    } else {
        document.getElementById('task-title').focus();
    }
}

function handleSearch() {
    const query = searchInput.value.toLowerCase().trim();
    
    if (!query) {
        displayTasks();
        return;
    }
    
    const filtered = tasks.filter(task => 
        task.title.toLowerCase().includes(query) ||
        (task.description && task.description.toLowerCase().includes(query))
    );
    
    const tempTasks = tasks;
    tasks = filtered;
    displayTasks();
    tasks = tempTasks;
}

function playNotificationSound() {
    const audio = document.getElementById('notification-sound');
    if (audio) {
        audio.play().catch(err => console.log('Erreur audio:', err));
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ========================================
// FONCTIONS UTILITAIRES POUR LES DATES
// ========================================

function formatDateTime(dateString) {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    
    // Vérifier si la date est valide
    if (isNaN(date.getTime())) return dateString;
    
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    };
    
    return date.toLocaleString('fr-FR', options);
}

function calculateDelay(dueDate, currentDate) {
    const diff = currentDate - dueDate;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) {
        return `${days} jour${days > 1 ? 's' : ''}`;
    } else if (hours > 0) {
        return `${hours} heure${hours > 1 ? 's' : ''}`;
    } else {
        const minutes = Math.floor(diff / (1000 * 60));
        return `${minutes} minute${minutes > 1 ? 's' : ''}`;
    }
}

function getTaskStatus(task, now) {
    const dueDate = new Date(task.due_date);
    const diffMs = dueDate - now;
    const diffHours = diffMs / (1000 * 60 * 60);
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    
    const status = {
        category: 'upcoming',
        cssClass: '',
        isOverdue: false,
        isUrgent: false,
        isSoon: false,
        timeRemaining: ''
    };
    
    // Calculer le temps restant
    if (diffMs < 0) {
        status.isOverdue = true;
        status.category = 'ongoing';
        status.cssClass = 'task-overdue';
        status.timeRemaining = calculateDelay(dueDate, now);
    } else if (diffHours <= 1) {
        status.isUrgent = true;
        status.category = 'ongoing';
        status.cssClass = 'task-urgent';
        const minutes = Math.floor(diffMs / (1000 * 60));
        status.timeRemaining = `${minutes} min`;
    } else if (diffHours <= 24) {
        status.isSoon = true;
        status.category = 'ongoing';
        status.cssClass = 'task-soon';
        const hours = Math.floor(diffHours);
        status.timeRemaining = `${hours}h`;
    } else if (diffDays <= 7) {
        status.category = 'upcoming';
        const days = Math.ceil(diffDays);
        status.timeRemaining = `dans ${days} jour${days > 1 ? 's' : ''}`;
    } else {
        status.category = 'upcoming';
        status.timeRemaining = `dans ${Math.ceil(diffDays)} jours`;
    }
    
    return status;
}