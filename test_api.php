<?php
require_once 'includes/config.php';

echo "<h2>🔍 Test API</h2>";

echo "<h3>1. Session</h3>";
if (isLoggedIn()) {
    echo "✅ Connecté - User ID: " . getUserId() . "<br>";
} else {
    echo "❌ Non connecté<br>";
}

echo "<h3>2. Fonctions disponibles</h3>";
echo function_exists('isLoggedIn') ? "✅ isLoggedIn()" : "❌ isLoggedIn()" . "<br>";
echo function_exists('getUserId') ? "✅ getUserId()" : "❌ getUserId()" . "<br>";
echo class_exists('Database') ? "✅ Database" : "❌ Database" . "<br>";
echo class_exists('Task') ? "✅ Task" : "❌ Task" . "<br>";

echo "<h3>3. Test direct</h3>";
if (isLoggedIn()) {
    $taskModel = new Task();
    $tasks = $taskModel->getAllByUser(getUserId());
    echo "✅ " . count($tasks) . " tâches trouvées<br>";
} else {
    echo "❌ Connectez-vous d'abord<br>";
}
?>