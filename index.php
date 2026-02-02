<?php
/**
 * Page principale - Dashboard
 * taskmaster/index.php
 */

require_once 'includes/config.php';

// Protéger la page (nécessite connexion)
requireLogin();

// Récupérer les infos de l'utilisateur
$user = getCurrentUser();

// Récupérer les catégories
$categoryModel = new Category();
$categories = $categoryModel->getAllByUser($user['id']);
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TODO-LIST - Dashboard</title>
    <link rel="stylesheet" href="css/style.css">
    <script src="js/data.js" defer></script>
    <script src="js/script.js" defer></script>
</head>
<body>
    <!-- Sidebar -->
    <aside class="sidebar">
        <div class="sidebar-header">
            <div class="logo">
                <div class="logo-icon">✓</div>
                <span class="logo-text">Will's TODO-LIST</span>
            </div>
        </div>

        <nav class="sidebar-nav">
            <a href="#" class="nav-item active" data-view="dashboard">
                <span class="nav-icon">📊</span>
                <span class="nav-text">Dashboard</span>
            </a>
            <a href="#" class="nav-item" data-view="tasks">
                <span class="nav-icon">✓</span>
                <span class="nav-text">Mes tâches</span>
            </a>
            <a href="#" class="nav-item" data-view="calendar">
                <span class="nav-icon">📅</span>
                <span class="nav-text">Calendrier</span>
            </a>
        </nav>

        <div class="sidebar-footer">
            <div class="user-profile">
                <div class="user-avatar">👤</div>
                <div class="user-info">
                    <div class="user-name"><?php echo h($user['username']); ?></div>
                    <div class="user-email"><?php echo h($user['email']); ?></div>
                </div>
            </div>
            <a href="logout.php" class="btn-logout">
                <span>🚪</span> Déconnexion
            </a>
        </div>
    </aside>

    <!-- Contenu principal -->
    <main class="main-content">
        <!-- Header -->
        <header class="top-header">
            <div class="header-left">
                <h1 class="page-title">Dashboard</h1>
                <p class="page-subtitle">
                    Bienvenue <?php echo h($user['username']); ?> ! Voici un aperçu de vos tâches
                </p>
            </div>

            <div class="header-right">
                <div class="search-box">
                    <span class="search-icon">🔍</span>
                    <input type="text" id="searchInput" placeholder="Rechercher une tâche..." />
                </div>

                <button id="notification-bell" class="icon-btn">
                    🔔
                    <span id="notification-badge" class="badge hidden">0</span>
                </button>

                <button id="theme-toggle" class="icon-btn">
                    <span id="theme-icon">🌙</span>
                </button>
            </div>
        </header>

        <!-- Panel de notifications -->
        <div id="notification-panel" class="notification-panel hidden">
            <div class="panel-header">
                <h3>🔔 Notifications</h3>
                <button id="close-notifications" class="btn-close">✕</button>
            </div>
            <div id="notification-list" class="notification-list"></div>
        </div>

        <!-- Contenu dynamique -->
        <div class="content-wrapper">
            <!-- Vue Dashboard -->
            <section id="dashboard-view" class="view-section active">
                <!-- Statistiques -->
                <div class="stats-grid">
                    <div class="stat-card card-total">
                        <div class="stat-icon">📋</div>
                        <div class="stat-content">
                            <div class="stat-value" id="stat-total">0</div>
                            <div class="stat-label">Total des tâches</div>
                        </div>
                    </div>

                    <div class="stat-card card-progress">
                        <div class="stat-icon">⏳</div>
                        <div class="stat-content">
                            <div class="stat-value" id="stat-progress">0</div>
                            <div class="stat-label">En cours</div>
                        </div>
                    </div>

                    <div class="stat-card card-completed">
                        <div class="stat-icon">✅</div>
                        <div class="stat-content">
                            <div class="stat-value" id="stat-completed">0</div>
                            <div class="stat-label">Terminées</div>
                        </div>
                    </div>

                    <div class="stat-card card-overdue">
                        <div class="stat-icon">⚠️</div>
                        <div class="stat-content">
                            <div class="stat-value" id="stat-overdue">0</div>
                            <div class="stat-label">En retard</div>
                        </div>
                    </div>
                </div>

                <!-- Barre de progression -->
                <div class="progress-section">
                    <div class="progress-header">
                        <h3>📈 Productivité</h3>
                        <span class="progress-percentage" id="progress-percentage">0%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" id="progress-fill"></div>
                    </div>
                </div>

                <!-- Tâches urgentes -->
                <div class="urgent-tasks-section">
                    <h3>🔥 Tâches urgentes</h3>
                    <div id="urgent-tasks-list" class="urgent-list"></div>
                </div>
            </section>

            <!-- Vue Tâches -->
            <section id="tasks-view" class="view-section">
                <!-- Formulaire d'ajout -->
                <div class="add-task-section">
                    <button class="btn-add-task" onclick="toggleTaskForm()">
                        <span>+</span> Ajouter une nouvelle tâche
                    </button>

                    <form id="task-form" class="task-form hidden">
                        <div class="form-row">
                            <div class="form-group flex-1">
                                <label for="task-title">📝 Titre *</label>
                                <input type="text" id="task-title" required placeholder="Ex: Réunion d'équipe">
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="task-description">📄 Description</label>
                            <textarea id="task-description" rows="3" placeholder="Détails de la tâche..."></textarea>
                        </div>

                        <div class="form-row">
                            <div class="form-group flex-1">
                                <label for="task-date">📅 Date d'échéance *</label>
                                <input type="datetime-local" id="task-date" required>
                            </div>

                            <div class="form-group">
                                <label for="task-priority">⭐ Priorité</label>
                                <select id="task-priority">
                                    <option value="low">Basse</option>
                                    <option value="medium" selected>Moyenne</option>
                                    <option value="high">Haute</option>
                                </select>
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="task-category">🏷️ Catégorie</label>
                            <select id="task-category">
                                <option value="">Aucune catégorie</option>
                                    <?php foreach ($categories as $category): ?>
                                <option value="<?php echo $category['id']; ?>">
                                    <?php echo h($category['name']); ?>
                                </option>
                                <?php endforeach; ?>
                            </select>
                        </div>

                        <div class="form-actions">
                            <button type="submit" class="btn-primary">
                                <span>💾</span> Enregistrer
                            </button>
                            <button type="button" class="btn-secondary" onclick="toggleTaskForm()">
                                Annuler
                            </button>
                        </div>
                    </form>
                </div>

                <!-- Filtres -->
                <div class="filters-bar">
                    <button class="filter-btn active" data-filter="all">Toutes</button>
                    <button class="filter-btn" data-filter="ongoing">En cours</button>
                    <button class="filter-btn" data-filter="upcoming">À venir</button>
                    <button class="filter-btn" data-filter="completed">Terminées</button>
                </div>

                <!-- Liste des tâches -->
                <div class="tasks-grid">
                    <div class="task-column">
                        <div class="column-header ongoing-header">
                            <span class="column-icon">⏳</span>
                            <h3 class="column-title">En cours</h3>
                            <span class="column-count" id="count-ongoing">0</span>
                        </div>
                        <div id="tasks-ongoing" class="tasks-list"></div>
                    </div>

                    <div class="task-column">
                        <div class="column-header upcoming-header">
                            <span class="column-icon">📅</span>
                            <h3 class="column-title">À venir</h3>
                            <span class="column-count" id="count-upcoming">0</span>
                        </div>
                        <div id="tasks-upcoming" class="tasks-list"></div>
                    </div>

                    <div class="task-column">
                        <div class="column-header completed-header">
                            <span class="column-icon">✅</span>
                            <h3 class="column-title">Terminées</h3>
                            <span class="column-count" id="count-completed">0</span>
                        </div>
                        <div id="tasks-completed" class="tasks-list"></div>
                    </div>
                </div>
            </section>

            <!-- Vue Calendrier (placeholder) -->
            <section id="calendar-view" class="view-section">
                <div class="calendar-placeholder">
                    <div class="placeholder-icon">📅</div>
                    <h2>Calendrier</h2>
                    <p>Vue calendrier en cours de développement</p>
                </div>
            </section>
        </div>
    </main>

    <!-- Audio pour les notifications -->
    <audio id="notification-sound" preload="auto">
        <source src="https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3" type="audio/mpeg">
    </audio>

<script src="js/utils.js"></script>
<script src="js/data.js"></script>
<script src="js/script.js"></script>
<script src="js/welcome-voice.js"></script> 

</body>
</html>