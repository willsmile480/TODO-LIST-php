<?php
require_once 'includes/config.php';

echo "<h1>Test Autoloader</h1>";

// Test 1 : Chemins
echo "<h2>1. Chemins définis</h2>";
echo "CLASSES_PATH: " . CLASSES_PATH . "<br>";
echo "Fichier Task.php existe ? " . (file_exists(CLASSES_PATH . '/Task.php') ? '✅ OUI' : '❌ NON') . "<br>";
echo "Fichier User.php existe ? " . (file_exists(CLASSES_PATH . '/User.php') ? '✅ OUI' : '❌ NON') . "<br>";

// Test 2 : Classes définies
echo "<h2>2. Classes chargées</h2>";
echo "Classe Task existe ? " . (class_exists('Task') ? '✅ OUI' : '❌ NON') . "<br>";
echo "Classe User existe ? " . (class_exists('User') ? '✅ OUI' : '❌ NON') . "<br>";

// Test 3 : Essayer de charger Task
echo "<h2>3. Essai d'instanciation</h2>";
try {
    $task = new Task();
    echo "✅ Task instanciée avec succès !<br>";
} catch (Exception $e) {
    echo "❌ Erreur : " . $e->getMessage() . "<br>";
}

// Test 4 : Classes déclarées
echo "<h2>4. Toutes les classes déclarées</h2>";
echo "<pre>";
print_r(get_declared_classes());
echo "</pre>";
?>