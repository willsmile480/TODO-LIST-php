<?php
/**
 * Page de connexion
 * taskmaster/login.php
 */

require_once 'includes/config.php';

// Si déjà connecté, rediriger
if (isLoggedIn()) {
    redirect('index.php?welcome=1');
}

$error = '';

// Traitement du formulaire
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    
    if (empty($email) || empty($password)) {
        $error = "Email et mot de passe requis";
    } else {
        $userModel = new User();
        $result = $userModel->login($email, $password);
        
        if ($result['success']) {
            // Redirection avec paramètre pour déclencher la voix de bienvenue
            redirect('index.php?welcome=1');
        } else {
            $error = $result['message'];
        }
    }
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Connexion - TaskMaster</title>
    <link rel="stylesheet" href="css/login.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
</head>
<body>
    <div class="particles-bg"></div>
    
    <div class="login-container">
        <div class="login-box">
            <div class="login-header">
                <div class="logo-container">
                    <div class="logo-circle">
                        <span class="logo-icon">✓</span>
                    </div>
                </div>
                <h1 class="app-title">William's TASKMASTER</h1>
                <p class="app-subtitle">Gérez vos tâches avec efficacité</p>
            </div>

            <?php if ($error): ?>
                <div class="error-message">
                    ⚠️ <?php echo h($error); ?>
                </div>
            <?php endif; ?>

            <form method="POST" action="" class="login-form">
                <div class="form-group">
                    <label for="email">
                        <span class="label-icon">📧</span>
                        Email
                    </label>
                    <input 
                        type="email" 
                        id="email" 
                        name="email" 
                        required 
                        placeholder="votre.email@example.com"
                        value="<?php echo h($_POST['email'] ?? ''); ?>"
                    >
                </div>

                <div class="form-group">
                    <label for="password">
                        <span class="label-icon">🔒</span>
                        Mot de passe
                    </label>
                    <input 
                        type="password" 
                        id="password" 
                        name="password" 
                        required 
                        placeholder="Votre mot de passe"
                    >
                </div>

                <button type="submit" class="btn-login">
                    <span class="btn-text">Se connecter</span>
                    <span class="btn-icon">→</span>
                </button>
            </form>

            <div class="login-footer">
                <p style="text-align: center; margin-top: 20px;">
                    Pas encore de compte ? 
                    <a href="register.php" style="color: #667eea; font-weight: 600;">S'inscrire</a>
                </p>
                
                <div class="feature-list" style="margin-top: 30px;">
                    <div class="feature-item">
                        <span class="feature-icon">🎯</span>
                        <span class="feature-text">Gestion intelligente</span>
                    </div>
                    <div class="feature-item">
                        <span class="feature-icon">🔔</span>
                        <span class="feature-text">Notifications en temps réel</span>
                    </div>
                    <div class="feature-item">
                        <span class="feature-icon">📊</span>
                        <span class="feature-text">Suivi de productivité</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>