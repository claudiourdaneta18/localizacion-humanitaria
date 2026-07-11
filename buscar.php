<?php
// Desactivar la impresión de errores en HTML para no romper el response.json() del JavaScript
ini_set('display_errors', 0);
error_reporting(E_ALL);

// Permitir peticiones desde el teléfono celular o cualquier dispositivo de la red
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$host = "localhost";
$usuario = "root";
$password = "";
$dbname = "apoyo_civil";

try {
    $conexion = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $usuario, $password);
    $conexion->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(["error" => "Error de conexión: " . $e->getMessage()]);
    exit();
}

// Verificar que llegue el parámetro de consulta
if (isset($_GET['consulta'])) {
    $consulta = trim($_GET['consulta']);
    
    if (!empty($consulta)) {
        // CORRECCIÓN: Buscamos por nombre_completo O por cedula, y traemos las columnas reales
        $sql = "SELECT cedula, nombre_completo, ubicacion_cuerpo 
                FROM personas_fallecidas 
                WHERE nombre_completo LIKE :consulta 
                   OR cedula LIKE :consulta";
        
        $stmt = $conexion->prepare($sql);
        $termino = "%" . $consulta . "%";
        $stmt->bindParam(':consulta', $termino);
        $stmt->execute();
        
        $resultados = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Devolvemos los datos en formato JSON impecable
        echo json_encode($resultados, JSON_UNESCAPED_UNICODE);
    } else {
        echo json_encode([]);
    }
} else {
    echo json_encode(["error" => "No se especificó ningún término de búsqueda."]);
}
exit();
?>