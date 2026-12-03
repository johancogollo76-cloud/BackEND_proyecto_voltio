import "dotenv/config";
import express from "express";
import cors from "cors";
import { authrouter } from "./routes/auth.routers.js";
import { productosrouter } from "./routes/productos.routers.js";

if (!process.env.JWT_SECRET) {
    console.error("Falta JWT_SECRET en el archivo .env");
    process.exit(1);
}

const app = express();

// CORS: la página corre en otro puerto, así que la API debe autorizarla.
// FRONT_ORIGIN admite varias direcciones separadas por coma.
// Si está vacío, se bloquean las peticiones de otros orígenes.
const origenes = (process.env.FRONT_ORIGIN ?? "")
    .split(",")
    .map(function (origen) { return origen.trim(); })
    .filter(Boolean);

if (origenes.length === 0) {
    console.warn("FRONT_ORIGIN está vacío: se bloqueará toda petición de otro origen.");
}

app.use(cors({
    origin: function (origin, callback) {
        // Sin cabecera Origin (curl, Postman, mismo origen): se permite.
        if (!origin) {
            return callback(null, true);
        }
        // Solo las páginas listadas en FRONT_ORIGIN.
        return callback(null, origenes.includes(origin));
    },
}));

app.set("json spaces", 2);
app.use(express.json());

app.use(authrouter);
app.use(productosrouter);

// Ruta que no existe
app.use(function (req, res) {
    res.status(404).json({ error: "Ruta no encontrada" });
});

// Errores que no se atraparon antes (por ejemplo un JSON mal escrito en el body)
app.use(function (error, req, res, next) {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ error: "El cuerpo de la petición no es un JSON válido" });
    }
    console.log(error);
    res.status(500).json({ error: "Error en el servidor" });
});

const puerto = Number(process.env.PORT ?? 3000);
app.listen(puerto, function () {
    console.log("Servidor listo en http://localhost:" + puerto);
});
