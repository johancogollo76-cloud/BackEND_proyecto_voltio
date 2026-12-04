# Proyecto final: API de productos (back-end)

API REST hecha con **Node.js y Express** que guarda los datos en **MySQL** (paquete `mysql2`). Tiene registro e inicio de sesión con **bcrypt** y **JWT**, y valida los datos devolviendo **un mensaje de error por cada campo**.

El front-end que la consume está en otro repositorio: `proyecto-front`.

## Requisitos

- Node.js 20 o superior
- MySQL 8 (o MariaDB) en tu equipo

## Cómo ejecutarlo

1. **Instala las dependencias**

   ```bash
   npm install
   ```

2. **Crea la base de datos.** Ejecuta el archivo [`database/tienda.sql`](database/tienda.sql) en MySQL Workbench, en la extensión de MySQL de VS Code o por consola:

   ```bash
   mysql -u root -p < database/tienda.sql
   ```

   Crea la base `tienda` con las tablas `productos` (con 20 productos de ejemplo) y `usuarios`. Ejecútalo una sola vez.

   > **¿Ya tenías la base creada con la versión anterior?** Los productos ahora tienen una columna `imagen` (la URL de su foto). En lugar de borrar todo, ejecuta [`database/agregar-imagen.sql`](database/agregar-imagen.sql), que solo agrega esa columna.

3. **Crea tu archivo `.env`.** Copia `.env.example` como `.env` y completa los valores:

   | Variable | Para qué sirve |
   |---|---|
   | `PORT` | Puerto de la API (por defecto 3000) |
   | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Conexión a MySQL |
   | `JWT_SECRET` | Clave para firmar los tokens. Escribe una frase larga y propia |
   | `FRONT_ORIGIN` | Direcciones de la página autorizadas por CORS, separadas por coma. Si la dejas vacía se bloquean las peticiones de otros orígenes |

4. **Inicia la API**

   ```bash
   npm start
   ```

   Debe aparecer `Servidor listo en http://localhost:3000`. Para reiniciar solo al guardar cambios usa `npm run dev`.

## Endpoints

Las rutas de lectura son públicas. Crear, editar y borrar exigen el encabezado `Authorization: Bearer <token>`.

| Método | Ruta | Token | Qué hace | Códigos |
|---|---|---|---|---|
| POST | `/registro` | No | Crea un usuario (clave cifrada con bcrypt) | 201, 400, 409 |
| POST | `/login` | No | Devuelve `{ token, usuario }` | 200, 400, 401 |
| GET | `/productos` | No | Lista los productos. Opcional `?max=50000` | 200, 400 |
| GET | `/productos/:id` | No | Un producto | 200, 400, 404 |
| POST | `/productos` | Sí | Crea un producto (`nombre`, `precio`; `stock` e `imagen` opcionales) | 201, 400, 401 |
| PUT | `/productos/:id` | Sí | Reemplaza el producto completo | 200, 400, 401, 404 |
| PATCH | `/productos/:id` | Sí | Cambia solo los campos enviados (`nombre`, `precio`, `stock`, `imagen`) | 200, 400, 401, 404 |
| DELETE | `/productos/:id` | Sí + admin | Elimina el producto | 204, 400, 401, 403, 404 |

Un `400` con un id que no es un número positivo, un JSON mal escrito o un campo inválido. Un `403` cuando el usuario no es administrador.

### Foto del producto

`imagen` es opcional y debe ser una URL que empiece por `http://` o `https://`. Si se envía vacía o `null`, el producto queda sin foto (el front dibuja una ilustración). Un valor inválido responde `400` con el error en el campo `imagen`.

### Errores por campo

Cuando los datos llegan mal, la respuesta trae un mensaje por cada campo con problema, para que la página los muestre debajo de cada uno:

```json
{
  "error": "Hay datos que corregir",
  "errores": {
    "nombre": "El nombre es obligatorio",
    "precio": "El precio no puede ser negativo"
  }
}
```

### Volver administrador a un usuario

Todos los usuarios nuevos tienen el rol `usuario`. Para que uno pueda borrar productos:

```sql
UPDATE usuarios SET rol = 'admin' WHERE email = 'tu-correo@ejemplo.com';
```

## Estructura

```
proyecto-back/
├── database/
│   ├── tienda.sql                 tablas productos y usuarios
│   └── agregar-imagen.sql         solo si ya tenías la base de la versión anterior
├── postman/                       colección con los endpoints probados
├── src/
│   ├── server.js                  Express, CORS y rutas
│   ├── db.js                      conexión a MySQL (mysql2)
│   ├── routes/
│   │   ├── auth.routers.js        /registro y /login
│   │   └── productos.routers.js   los 6 endpoints de productos
│   ├── middlewares/middlewares.js verificarToken y soloAdmin
│   └── utils/validaciones.js      validación con un mensaje por campo
├── .env.example
└── package.json
```

## Colección de Postman

Importa [`postman/proyecto-productos.postman_collection.json`](postman/proyecto-productos.postman_collection.json). Cada petición comprueba el código de estado esperado.

1. Ejecuta **Registro (201)** con un correo nuevo. Usa ese mismo correo en las peticiones de registro repetido y login.
2. Antes del login, [asigna el rol de administrador](#volver-administrador-a-un-usuario) en MySQL al usuario que acabas de registrar.
3. Ejecuta **Login (200) - guarda el token** y luego las peticiones de **Productos** en el orden de la colección. El login guarda el token y el POST de creación guarda el id que usan las peticiones siguientes.
4. **DELETE (204)** usa el id del producto creado en la prueba. Con el rol `usuario`, la API devuelve `403`.

## Retos

- ✅ **El rol desde la base de datos.** `soloAdmin` consulta el rol del usuario en MySQL en cada petición en lugar de confiar en el token. Si le quitan el rol de administrador, deja de poder borrar aunque su token siga vigente; si borran al usuario, responde 401.
- ⬜ ORM: no se hizo; las consultas se escriben con `mysql2`.
