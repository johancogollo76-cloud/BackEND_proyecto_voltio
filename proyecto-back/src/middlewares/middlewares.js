import jwt from "jsonwebtoken";
import { db } from "../db.js";

// Revisa que llegue un token válido en: Authorization: Bearer <token>
export function verificarToken(req, res, next) {
    const header = req.headers.authorization ?? "";
    const [tipo, token] = header.split(" ");

    if (tipo !== "Bearer" || !token) {
        return res.status(401).json({ error: "Falta el token" });
    }

    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({ error: "Token inválido o vencido" });
    }
}

// Reto 1: el rol se consulta en la base de datos en cada petición,
// no se confía en el rol que trae el token (puede haber cambiado desde que inició sesión).
// Debe ir después de verificarToken.
export async function soloAdmin(req, res, next) {
    try {
        const resultado = await db.query(
            "SELECT rol FROM usuarios WHERE id = ?",
            [req.usuario.id]
        );
        const filas = resultado[0];

        if (filas.length === 0) {
            return res.status(401).json({ error: "El usuario del token ya no existe" });
        }
        if (filas[0].rol !== "admin") {
            return res.status(403).json({ error: "Solo administradores" });
        }
        next();
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
}
