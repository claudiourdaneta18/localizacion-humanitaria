-- 1. Crear la base de datos si no existe
CREATE DATABASE IF NOT EXISTS apoyo_civil CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE apoyo_civil;

-- 2. Crear la tabla adaptada a tus campos actuales
CREATE TABLE IF NOT EXISTS personas_fallecidas (
    cedula VARCHAR(15) NOT NULL,
    rango INT AUTO_INCREMENT UNIQUE,
    nombre_completo VARCHAR(150) NOT NULL,
    ubicacion_cuerpo VARCHAR(255) NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (cedula)
) ENGINE=InnoDB;