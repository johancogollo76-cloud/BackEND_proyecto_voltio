import express from "express";
import { db } from "../db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { validarCredenciales, hayErrores } from "../utils/validaciones.js";

export const authrouter = express.Router();

// POST /registro
authrouter.post("/registro", async function (req, res) {
    try {
        const { errores, datos } = validarCredenciales(req.body, true);
        if (hayErrores(errores)) {
            return res.status(400).json({ error: "Hay datos que corregir", errores: errores });
        }

        const existe = await db.query(
            "SELECT id FROM usuarios WHERE email = ?",
            [datos.email]
        );
        if (existe[0].length > 0) {
            return res.status(409).json({
                error: "El email ya está registrado",
                errores: { email: "Ya existe una cuenta con este email" }
            });
        }

        const hash = await bcrypt.hash(datos.password, 10);
        const resultado = await db.query(
            "INSERT INTO usuarios (email, password_hash) VALUES (?, ?)",
            [datos.email, hash]
        );

        res.status(201).json({ id: resultado[0].insertId, email: datos.email, rol: "usuario" });
    } catch (error) {
        // Dos registros simultáneos con el mismo email: el UNIQUE de la BD lo rechaza
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "El email ya está registrado",
                errores: { email: "Ya existe una cuenta con este email" }
            });
        }
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// POST /login
authrouter.post("/login", async function (req, res) {
    try {
        const { errores, datos } = validarCredenciales(req.body, false);
        if (hayErrores(errores)) {
            return res.status(400).json({ error: "Hay datos que corregir", errores: errores });
        }

        const resultado = await db.query(
            "SELECT * FROM usuarios WHERE email = ?",
            [datos.email]
        );
        const filas = resultado[0];
        if (filas.length === 0) {
            return res.status(401).json({ error: "Email o contraseña incorrectos" });
        }

        const usuario = filas[0];
        const coincide = await bcrypt.compare(datos.password, usuario.password_hash);
        if (!coincide) {
            return res.status(401).json({ error: "Email o contraseña incorrectos" });
        }

        const token = jwt.sign(
            { id: usuario.id, email: usuario.email, rol: usuario.rol },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.status(200).json({
            token: token,
            usuario: { id: usuario.id, email: usuario.email, rol: usuario.rol }
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});
