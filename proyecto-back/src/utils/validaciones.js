// Cada función devuelve { errores, datos }.
// errores: un mensaje por cada campo con problema, por ejemplo { nombre: "...", precio: "..." }
// datos:   los valores ya limpios, listos para guardar.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function vacio(valor) {
    return valor === undefined || valor === null || valor === "";
}

// modo: "crear" (nombre y precio obligatorios, stock opcional)
//       "reemplazar" (PUT: los tres obligatorios)
//       "parcial" (PATCH: solo se revisan los campos que llegan)
// La imagen (URL de la foto) es opcional en los tres modos.
export function validarProducto(body, modo) {
    const errores = {};
    const datos = {};
    const { nombre, precio, stock, imagen } = body ?? {};

    if (modo !== "parcial" || nombre !== undefined) {
        if (typeof nombre !== "string" || nombre.trim() === "") {
            errores.nombre = "El nombre es obligatorio";
        } else if (nombre.trim().length > 100) {
            errores.nombre = "El nombre no puede tener más de 100 caracteres";
        } else {
            datos.nombre = nombre.trim();
        }
    }

    if (modo !== "parcial" || precio !== undefined) {
        if (vacio(precio)) {
            errores.precio = "El precio es obligatorio";
        } else if (typeof precio !== "number" || !Number.isFinite(precio)) {
            errores.precio = "El precio debe ser un número";
        } else if (precio < 0) {
            errores.precio = "El precio no puede ser negativo";
        } else if (precio > 99999999.99) {
            errores.precio = "El precio es demasiado alto";
        } else {
            datos.precio = precio;
        }
    }

    const stockObligatorio = modo === "reemplazar";
    if (stock !== undefined || stockObligatorio) {
        if (vacio(stock)) {
            errores.stock = "El stock es obligatorio";
        } else if (typeof stock !== "number" || !Number.isInteger(stock)) {
            errores.stock = "El stock debe ser un número entero";
        } else if (stock < 0) {
            errores.stock = "El stock no puede ser negativo";
        } else if (stock > 2147483647) {
            errores.stock = "El stock es demasiado alto";
        } else {
            datos.stock = stock;
        }
    }

    // imagen: URL opcional. Vacía o null = sin foto
    if (modo !== "parcial" || imagen !== undefined) {
        if (vacio(imagen) || (typeof imagen === "string" && imagen.trim() === "")) {
            datos.imagen = null;
        } else if (typeof imagen !== "string") {
            errores.imagen = "La imagen debe ser una dirección (URL) escrita como texto";
        } else if (!/^https?:\/\/\S+$/i.test(imagen.trim())) {
            errores.imagen = "La imagen debe ser una URL que empiece por http:// o https://";
        } else if (imagen.trim().length > 500) {
            errores.imagen = "La dirección de la imagen no puede tener más de 500 caracteres";
        } else {
            datos.imagen = imagen.trim();
        }
    }

    return { errores, datos };
}

// esRegistro = true aplica además las reglas de la clave nueva
export function validarCredenciales(body, esRegistro) {
    const errores = {};
    const datos = {};
    const { email, password } = body ?? {};

    if (typeof email !== "string" || email.trim() === "") {
        errores.email = "El email es obligatorio";
    } else if (!EMAIL.test(email.trim())) {
        errores.email = "Escribe un email válido, por ejemplo nombre@correo.com";
    } else if (email.trim().length > 100) {
        errores.email = "El email no puede tener más de 100 caracteres";
    } else {
        datos.email = email.trim().toLowerCase();
    }

    if (typeof password !== "string" || password === "") {
        errores.password = "La contraseña es obligatoria";
    } else if (esRegistro && password.length < 6) {
        errores.password = "La contraseña debe tener al menos 6 caracteres";
    } else if (esRegistro && Buffer.byteLength(password) > 72) {
        // bcrypt solo usa los primeros 72 bytes de la clave
        errores.password = "La contraseña no puede superar los 72 caracteres";
    } else {
        datos.password = password;
    }

    return { errores, datos };
}

export function hayErrores(errores) {
    return Object.keys(errores).length > 0;
}

// id de la URL: entero positivo o null
export function leerId(texto) {
    const id = Number(texto);
    return Number.isInteger(id) && id > 0 ? id : null;
}
