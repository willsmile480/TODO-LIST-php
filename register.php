<?php
/**
 * Page d'inscription avec décorations de Noël
 * taskmaster/register.php
 */

require_once 'includes/config.php';

if (isLoggedIn()) {
    redirect('index.php?welcome=1&new=1');
}

$error = '';
$registrationSuccess = false;
$username = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    $confirmPassword = $_POST['confirm_password'] ?? '';
    
    if (empty($username) || empty($email) || empty($password)) {
        $error = "Tous les champs sont obligatoires";
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = "Email invalide";
    } elseif (strlen($password) < 6) {
        $error = "Le mot de passe doit contenir au moins 6 caractères";
    } elseif ($password !== $confirmPassword) {
        $error = "Les mots de passe ne correspondent pas";
    } else {
        $userModel = new User();
        $result = $userModel->create($username, $email, $password);
        
        if ($result['success']) {
            $loginResult = $userModel->login($email, $password);
            
            if ($loginResult['success']) {
                $registrationSuccess = true;
                $_SESSION['just_logged_in'] = true;
                $_SESSION['celebration_username'] = $username;
                header("refresh:1;url=index.php");
            }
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
    <title>Inscription - TaskMaster 🎄</title>
    <link rel="stylesheet" href="css/login.css">
    <link rel="stylesheet" href="css/celebration.css">
    <link rel="stylesheet" href="css/christmas.css">
</head>
<body>
    <!-- Décorations de Noël -->
    <div class="christmas-decorations">
        <!-- Arbre de Noël lumineux -->
        <div class="christmas-tree-container">
            <div class="tree-star">⭐</div>
            <div class="tree-part"></div>
            <div class="tree-part"></div>
            <div class="tree-part"></div>
            <div class="tree-trunk"></div>
            
            <!-- Lumières sur l'arbre -->
            <div class="tree-lights">
                <div class="light"></div>
                <div class="light"></div>
                <div class="light"></div>
                <div class="light"></div>
                <div class="light"></div>
                <div class="light"></div>
                <div class="light"></div>
                <div class="light"></div>
                <div class="light"></div>
                <div class="light"></div>
                <div class="light"></div>
                <div class="light"></div>
                <div class="light"></div>
                <div class="ornament"></div>
                <div class="ornament"></div>
                <div class="ornament"></div>
                <div class="ornament"></div>
                <div class="ornament"></div>
                <div class="ornament"></div>
            </div>
        </div>
        
        <!-- Père Noël sur son traîneau -->
        <div class="santa-container">
            <!-- Rennes -->
            <div class="reindeer">🦌</div>
            <div class="reindeer">🦌</div>
            <div class="reindeer">🦌</div>
            <div class="reindeer">🦌</div>
            
            <!-- Traîneau -->
            <div class="sleigh">
                <div class="sleigh-body">
                    <div class="sleigh-runner"></div>
                </div>
                <div class="santa">🎅</div>
                <div class="gift-bag">🎁</div>
                <div class="magic-trail"></div>
                
                <!-- Étoiles magiques -->
                <div class="star-sparkle">✨</div>
                <div class="star-sparkle">⭐</div>
                <div class="star-sparkle">💫</div>
            </div>
        </div>
    </div>
    
    <!-- Flocons de neige -->
    <div class="snowflakes">
        <div class="snowflake">❄</div>
        <div class="snowflake">❅</div>
        <div class="snowflake">❆</div>
        <div class="snowflake">❄</div>
        <div class="snowflake">❅</div>
        <div class="snowflake">❆</div>
        <div class="snowflake">❄</div>
        <div class="snowflake">❅</div>
        <div class="snowflake">❆</div>
        <div class="snowflake">❄</div>
        <div class="snowflake">❅</div>
        <div class="snowflake">❆</div>
        <div class="snowflake">❄</div>
        <div class="snowflake">❅</div>
        <div class="snowflake">❆</div>
        <div class="snowflake">❄</div>
        <div class="snowflake">❅</div>
        <div class="snowflake">❆</div>
        <div class="snowflake">❄</div>
        <div class="snowflake">❅</div>
        <div class="snowflake">❅</div>
        <div class="snowflake">❅</div>
        <div class="snowflake">❅</div>
        <div class="snowflake">❅</div>
        <div class="snowflake">❅</div>
        <div class="snowflake">❅</div>
    </div>
    
    <div class="particles-bg"></div>
    
    <div class="login-container">
        <div class="login-box">
            <div class="login-header">
                <div class="logo-container">
                    <div class="logo-circle">
                        <span class="logo-icon">✔️</span>
                    </div>
                </div>
                <h1 class="app-title">William's TASKMASTER 🎅</h1>
                <p class="app-subtitle">🎄 Créer un compte - Joyeux Noël ! 🎁</p>
            </div>

            <?php if ($error): ?>
                <div class="error-message">
                    ⚠️ <?php echo h($error); ?>
                </div>
            <?php endif; ?>

            <form method="POST" action="" class="login-form">
                <div class="form-group">
                    <label for="username">
                        <span class="label-icon">🎅</span>
                        Nom d'utilisateur
                    </label>
                    <input 
                        type="text" 
                        id="username" 
                        name="username" 
                        required 
                        placeholder="Choisissez un nom d'utilisateur"
                        value="<?php echo h($_POST['username'] ?? ''); ?>"
                    >
                </div>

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
                        placeholder="Minimum 6 caractères"
                    >
                </div>

                <div class="form-group">
                    <label for="confirm_password">
                        <span class="label-icon">🔒</span>
                        Confirmer le mot de passe
                    </label>
                    <input 
                        type="password" 
                        id="confirm_password" 
                        name="confirm_password" 
                        required 
                        placeholder="Retapez votre mot de passe"
                    >
                </div>

                <button type="submit" class="btn-login">
                    <span class="btn-text">🎁 Créer mon compte</span>
                    <span class="btn-icon">→</span>
                </button>
            </form>

            <div class="login-footer">
                <p style="text-align: center; margin-top: 20px;">
                    Vous avez déjà un compte ? 
                    <a href="login.php">Se connecter 🎄</a>
                </p>
                
                <div style="text-align: center; margin-top: 20px; padding: 15px; background: rgba(255, 255, 255, 0.05); border-radius: 12px; border: 2px solid rgba(255, 215, 0, 0.3);">
                    <p style="font-size: 1.2rem; margin: 0;">
                        🎅 <strong style="color: #ffd700;">Joyeux Noël !</strong> 🎄
                    </p>
                    <p style="font-size: 0.9rem; color: rgba(255, 255, 255, 0.7); margin: 8px 0 0 0;">
                        Que cette période de fêtes vous apporte joie et productivité ! ✨
                    </p>
                </div>
            </div>
        </div>
    </div>

    <audio autoplay loop volume="0.3">
        <source src="https://www.bensound.com/bensound-music/bensound-christmastime.mp3" type="audio/mpeg">
    </audio>
</body>
</html>