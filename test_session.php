<?php
require_once 'includes/config.php';
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Test de Session</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5; }
        .box { background: white; padding: 20px; margin: 10px 0; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        h1 { color: #333; }
        h2 { color: #667eea; border-bottom: 2px solid #667eea; padding-bottom: 10px; }
        pre { background: #f0f0f0; padding: 15px; border-radius: 4px; overflow-x: auto; }
        .success { color: #22c55e; font-weight: bold; }
        .error { color: #ef4444; font-weight: bold; }
    </style>
</head>
<body>
    <h1>🔍 Test de Session - TaskMaster</h1>
    
    <div class="box">
        <h2>1. Session démarrée ?</h2>
        <p>
            <?php 
            if (session_status() === PHP_SESSION_ACTIVE) {
                echo '<span class="success">✅ OUI - Session active</span>';
            } else {
                echo '<span class="error">❌ NON - Session non active</span>';
            }
            ?>
        </p>
        <p><strong>Session ID:</strong> <?php echo session_id(); ?></p>
    </div>

    <div class="box">
        <h2>2. Contenu de $_SESSION</h2>
        <pre><?php print_r($_SESSION); ?></pre>
    </div>

    <div class="box">
        <h2>3. User ID</h2>
        <p>
            <?php 
            if (isset($_SESSION['user_id'])) {
                echo '<span class="success">✅ User ID: ' . $_SESSION['user_id'] . '</span>';
            } else {
                echo '<span class="error">❌ User ID non défini</span>';
            }
            ?>
        </p>
    </div>

    <div class="box">
        <h2>4. isLoggedIn()</h2>
        <p>
            <?php 
            if (isLoggedIn()) {
                echo '<span class="success">✅ Utilisateur connecté</span>';
            } else {
                echo '<span class="error">❌ Utilisateur non connecté</span>';
            }
            ?>
        </p>
    </div>

    <div class="box">
        <h2>5. getCurrentUser()</h2>
        <pre><?php print_r(getCurrentUser()); ?></pre>
    </div>

    <div class="box">
        <h2>6. getUserId()</h2>
        <p>
            <?php 
            $userId = getUserId();
            if ($userId) {
                echo '<span class="success">✅ User ID: ' . $userId . '</span>';
            } else {
                echo '<span class="error">❌ Aucun User ID</span>';
            }
            ?>
        </p>
    </div>

    <div class="box">
        <h2>7. Test API Auth</h2>
        <p>Testez manuellement : <a href="api/auth.php?action=check" target="_blank">api/auth.php?action=check</a></p>
    </div>

    <div class="box">
        <h2>8. Actions</h2>
        <p>
            <a href="logout.php" style="color: #ef4444;">🚪 Se déconnecter</a> | 
            <a href="login.php" style="color: #667eea;">🔐 Se connecter</a> | 
            <a href="index.php" style="color: #22c55e;">🏠 Dashboard</a>
        </p>
    </div>
</body>
</html>