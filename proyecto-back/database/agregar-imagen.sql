-- Solo si YA creaste la base de datos con la versión anterior (sin fotos).
-- Agrega la columna imagen a la tabla productos. Ejecútalo una sola vez.

USE tienda;

ALTER TABLE productos
    ADD COLUMN imagen VARCHAR(500) NULL AFTER stock;

ALTER TABLE productos ADD COLUMN imagen VARCHAR(500) NULL AFTER stock;