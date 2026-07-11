<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Permitir peticiones desde tu app móvil (CORS)
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST");

// ==========================================================================
// 1. CONFIGURACIÓN DE LA CONEXIÓN A LA BASE DE DATOS
// ==========================================================================
$host     = "localhost"; 
$usuario  = "root";
$password = ""; 
$dbname   = "apoyo_civil";

try {
    $conexion = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $usuario, $password);
    $conexion->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Error crítico de conexión: " . $e->getMessage());
}

// ==========================================================================
// 2. CAPTURA INTELIGENTE DE DATOS (SOPORTA FORMULARIO Y JSON MÓVIL)
// ==========================================================================
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // Intentar leer si viene como JSON (Común en Fetch API desde Apps)
    $inputJSON = file_get_contents('php://input');
    $input = json_decode($inputJSON, true);

    // Si efectivamente era un JSON, usamos esos datos. Si no, usamos el $_POST clásico
    $cedula = isset($input['cedula']) ? trim($input['cedula']) : (isset($_POST['cedula']) ? trim($_POST['cedula']) : '');
    $nombre = isset($input['nombre']) ? trim($input['nombre']) : (isset($_POST['nombre']) ? trim($_POST['nombre']) : '');
    $sector = isset($input['sector']) ? trim($input['sector']) : (isset($_POST['sector']) ? trim($_POST['sector']) : '');
    $fosa   = isset($input['fosa']) ? trim($input['fosa']) : (isset($_POST['fosa']) ? trim($_POST['fosa']) : '');

    $ubicacion_completa = "Sector: " . $sector . " - Fosa: " . $fosa;

    // ==========================================================================
    // 3. VALIDACIÓN E INSERCIÓN
    // ==========================================================================
    if (!empty($cedula) && !empty($nombre) && !empty($sector) && !empty($fosa)) {
        
        try {
            $sql = "INSERT INTO personas_fallecidas (cedula, nombre_completo, ubicacion_cuerpo) 
                    VALUES (:cedula, :nombre, :ubicacion)";
            
            $stmt = $conexion->prepare($sql);
            
            $stmt->bindParam(':cedula', $cedula);
            $stmt->bindParam(':nombre', $nombre);
            $stmt->bindParam(':ubicacion', $ubicacion_completa); 
            
            if ($stmt->execute()) {
                echo "<script>
                        alert('¡Éxito total! Registro guardado.');
                        window.location.href = 'http://192.168.101.110/claudio/programar/misOcurrencias/www/index.html';
                      </script>";
                exit();
            }

        } catch (PDOException $errorSQL) {
            if ($errorSQL->getCode() == 23000) {
                echo "<script>alert('Error: La cédula ya está registrada.');</script>";
            } else {
                echo "<h2>Error interno de base de datos:</h2>" . $errorSQL->getMessage();
            }
            exit();
        }

    } else {
        // Revelar exactamente qué variable se quedó vacía en el servidor
        echo "<h2>Error de datos recibidos:</h2>";
        echo "Cédula detectada: [" . htmlspecialchars($cedula) . "]<br>";
        echo "Nombre detectado: [" . htmlspecialchars($nombre) . "]<br>";
        echo "Sector detectado: [" . htmlspecialchars($sector) . "]<br>";
        echo "Fosa detectada: [" . htmlspecialchars($fosa) . "]<br><br>";
        echo "Por favor, verifica que los campos tengan datos y coincidan sus atributos 'name' en el HTML.";
        exit();
    }
}
?>