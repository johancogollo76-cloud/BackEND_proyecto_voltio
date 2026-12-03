import express from "express";
import { db } from "../db.js";
import { verificarToken, soloAdmin } from "../middlewares/middlewares.js";
import { validarProducto, hayErrores, leerId } from "../utils/validaciones.js";

export const productosrouter = express.Router();

const ID_INVALIDO = {
    error: "El id debe ser un número entero positivo",
    errores: { id: "El id debe ser un número entero positivo" }
};

// GET /productos  (opcional: ?max=50000)
productosrouter.get("/productos", async function (req, res) {
    try {
        const max = req.query.max;

        if (max === undefined || (typeof max === "string" && max.trim() === "")) {
            const resultado = await db.query("SELECT * FROM productos ORDER BY id");
            return res.status(200).json(resultado[0]);
        }

        // Number.isFinite rechaza NaN, Infinity y valores que no sean números.
        const precioMaximo = typeof max === "string" ? Number(max) : NaN;
        if (!Number.isFinite(precioMaximo) || precioMaximo < 0) {
            return res.status(400).json({
                error: "max debe ser un número",
                errores: { max: "El precio máximo debe ser un número mayor o igual a 0" }
            });
        }

        const resultado = await db.query(
            "SELECT * FROM productos WHERE precio <= ? ORDER BY id",
            [precioMaximo]
        );
        res.status(200).json(resultado[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// GET /productos/:id
productosrouter.get("/productos/:id", async function (req, res) {
    try {
        const id = leerId(req.params.id);
        if (id === null) {
            return res.status(400).json(ID_INVALIDO);
        }

        const resultado = await db.query(
            "SELECT * FROM productos WHERE id = ?",
            [id]
        );
        const filas = resultado[0];

        if (filas.length === 0) {
            return res.status(404).json({ error: "No existe" });
        }
        res.status(200).json(filas[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// POST /productos  (nombre y precio obligatorios; stock opcional, por defecto 0; imagen opcional)
productosrouter.post("/productos", verificarToken, async function (req, res) {
    try {
        const { errores, datos } = validarProducto(req.body, "crear");
        if (hayErrores(errores)) {
            return res.status(400).json({ error: "Hay datos que corregir", errores: errores });
        }

        const stock = datos.stock ?? 0;
        const resultado = await db.query(
            "INSERT INTO productos (nombre, precio, stock, imagen) VALUES (?, ?, ?, ?)",
            [datos.nombre, datos.precio, stock, datos.imagen]
        );

        res.status(201).json({
            id: resultado[0].insertId,
            nombre: datos.nombre,
            precio: datos.precio,
            stock: stock,
            imagen: datos.imagen
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// PUT /productos/:id  (reemplaza todo el producto)
productosrouter.put("/productos/:id", verificarToken, async function (req, res) {
    try {
        const id = leerId(req.params.id);
        if (id === null) {
            return res.status(400).json(ID_INVALIDO);
        }

        const existe = await db.query(
            "SELECT id FROM productos WHERE id = ?",
            [id]
        );
        if (existe[0].length === 0) {
            return res.status(404).json({ error: "No existe" });
        }

        const { errores, datos } = validarProducto(req.body, "reemplazar");
        if (hayErrores(errores)) {
            return res.status(400).json({ error: "Hay datos que corregir", errores: errores });
        }

        await db.query(
            "UPDATE productos SET nombre = ?, precio = ?, stock = ?, imagen = ? WHERE id = ?",
            [datos.nombre, datos.precio, datos.stock, datos.imagen, id]
        );

        res.status(200).json({ id: id, nombre: datos.nombre, precio: datos.precio, stock: datos.stock, imagen: datos.imagen });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// PATCH /productos/:id  (cambia solo los campos enviados)
productosrouter.patch("/productos/:id", verificarToken, async function (req, res) {
    try {
        const id = leerId(req.params.id);
        if (id === null) {
            return res.status(400).json(ID_INVALIDO);
        }

        const existe = await db.query(
            "SELECT * FROM productos WHERE id = ?",
            [id]
        );
        if (existe[0].length === 0) {
            return res.status(404).json({ error: "No existe" });
        }

        const body = req.body ?? {};
        if (body.nombre === undefined && body.precio === undefined && body.stock === undefined && body.imagen === undefined) {
            return res.status(400).json({
                error: "No enviaste ningún campo. Envía nombre, precio, stock o imagen",
                errores: {}
            });
        }

        const { errores, datos } = validarProducto(body, "parcial");
        if (hayErrores(errores)) {
            return res.status(400).json({ error: "Hay datos que corregir", errores: errores });
        }

        // Partimos del producto que ya existe y cambiamos lo que llegó
        const producto = existe[0][0];
        if (datos.nombre !== undefined) {
            producto.nombre = datos.nombre;
        }
        if (datos.precio !== undefined) {
            producto.precio = datos.precio;
        }
        if (datos.stock !== undefined) {
            producto.stock = datos.stock;
        }
        if (datos.imagen !== undefined) {
            producto.imagen = datos.imagen;
        }

        await db.query(
            "UPDATE productos SET nombre = ?, precio = ?, stock = ?, imagen = ? WHERE id = ?",
            [producto.nombre, producto.precio, producto.stock, producto.imagen, id]
        );

        res.status(200).json(producto);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// DELETE /productos/:id  (token + administrador)
productosrouter.delete("/productos/:id", verificarToken, soloAdmin, async function (req, res) {
    try {
        const id = leerId(req.params.id);
        if (id === null) {
            return res.status(400).json(ID_INVALIDO);
        }

        const resultado = await db.query(
            "DELETE FROM productos WHERE id = ?",
            [id]
        );

        if (resultado[0].affectedRows === 0) {
            return res.status(404).json({ error: "No existe" });
        }
        res.status(204).end();
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});
