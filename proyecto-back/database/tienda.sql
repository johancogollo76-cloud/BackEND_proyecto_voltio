-- Base de datos de la tienda: tabla del recurso (productos) y tabla de usuarios.
-- Ejecútalo una sola vez (por ejemplo en MySQL Workbench o la extensión de MySQL de VS Code).

CREATE DATABASE IF NOT EXISTS tienda
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE tienda;

CREATE TABLE IF NOT EXISTS productos (
    id     INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100)  NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    stock  INT           NOT NULL DEFAULT 0,
    imagen VARCHAR(500)  NULL                      -- URL de la foto del producto (opcional)
);

CREATE TABLE IF NOT EXISTS usuarios (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    email         VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,           -- aquí va el hash de bcrypt, nunca la clave
    rol           VARCHAR(20)  NOT NULL DEFAULT 'usuario'
);

INSERT INTO productos (nombre, precio, stock) VALUES
('teclado', 80000, 10),
('mouse', 35000, 25),
('monitor', 650000, 8),
('portatil', 2500000, 5),
('audifonos', 120000, 15),
('impresora', 450000, 7),
('memoria USB', 25000, 30),
('disco duro externo', 280000, 12),
('webcam', 95000, 18),
('parlantes', 85000, 20),
('microfono', 150000, 9),
('tablet', 900000, 6),
('cargador', 45000, 22),
('alfombrilla mouse', 20000, 40),
('silla ergonomica', 750000, 4),
('router', 180000, 11),
('cable HDMI', 30000, 35),
('memoria RAM', 160000, 14),
('tarjeta grafica', 1800000, 3),
('ventilador USB', 40000, 16);


select * from usuarios;


-- Para volver administrador a un usuario ya registrado:
-- UPDATE usuarios SET rol = 'admin' WHERE email = 'tu-correo@ejemplo.com';

select * from productos;