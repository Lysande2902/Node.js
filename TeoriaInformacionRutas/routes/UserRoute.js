const express = require('express');
const fs = require('fs'); // Importamos el módulo File System de Node.js para leer y escribir archivos.
const path = require('path'); // Importamos el módulo Path para manejar rutas de archivos.

const api = express.Router();

// Definimos la ruta a nuestra base de datos JSON.
// path.join(__dirname, '..', 'db.json') construye una ruta segura y correcta sin importar el sistema operativo.
const dbPath = path.join(__dirname, '..', 'db.json');

// --- FUNCIÓN AUXILIAR PARA LEER LA BASE DE DATOS ---
const readDB = () => {
    // Leemos el archivo de forma síncrona (para simplicidad en este ejemplo).
    const data = fs.readFileSync(dbPath, 'utf8');
    // Convertimos el texto JSON a un objeto de JavaScript.
    return JSON.parse(data);
};

// --- FUNCIÓN AUXILIAR PARA ESCRIBIR EN LA BASE DE DATOS ---
const writeDB = (data) => {
    // Convertimos el objeto de JavaScript de vuelta a un string JSON formateado (con 2 espacios de indentación).
    const jsonString = JSON.stringify(data, null, 2);
    // Escribimos el string en el archivo, sobrescribiendo el contenido anterior.
    fs.writeFileSync(dbPath, jsonString, 'utf8');
};

// --- ENDPOINTS ---

/**
 * @endpoint GET /api/usuarios/:id
 * @description Demuestra el uso de PARÁMETROS DE RUTA.
 * Busca y devuelve un usuario específico por su ID.
 */
api.get('/usuarios/:id', (req, res) => {
    // 1. Leemos la base de datos.
    const db = readDB();

    // 2. Obtenemos el ID de los parámetros de la ruta. req.params.id es un string, lo convertimos a número.
    const userId = parseInt(req.params.id);

    // 3. Buscamos el usuario en el arreglo 'usuarios'.
    const usuario = db.usuarios.find(u => u.id === userId);

    // 4. Respondemos.
    if (usuario) {
        res.json(usuario); // Si se encuentra, se devuelve el objeto del usuario.
    } else {
        res.status(404).json({ mensaje: 'Usuario no encontrado' }); // Si no, error 404.
    }
});

/**
 * @endpoint GET /api/usuarios
 * @description Demuestra el uso de PARÁMETROS DE CONSULTA (Query Params).
 * Devuelve todos los usuarios o filtra por nombre si se proporciona.
 */
api.get('/usuarios', (req, res) => {
    // 1. Leemos la base de datos.
    let db = readDB();
    let usuarios = db.usuarios;

    // 2. Obtenemos el parámetro de consulta 'nombre' de la URL (ej: ?nombre=Ana).
    const nombreQuery = req.query.nombre;

    // 3. Si hay un query 'nombre', filtramos el arreglo de usuarios.
    if (nombreQuery) {
        usuarios = usuarios.filter(u => u.nombre.toLowerCase().includes(nombreQuery.toLowerCase()));
    }

    // 4. Respondemos con el arreglo completo o el filtrado.
    res.json(usuarios);
});

/**
 * @endpoint POST /api/usuarios
 * @description Demuestra el uso del CUERPO DE LA SOLICITUD (Request Body).
 * Crea un nuevo usuario y lo guarda en la base de datos.
 */
api.post('/usuarios', (req, res) => {
    // 1. Leemos la base de datos actual.
    const db = readDB();

    // 2. Obtenemos el nuevo usuario del cuerpo de la solicitud.
    const nuevoUsuario = req.body;

    // 3. Creamos un nuevo ID para el usuario. 
    // (En una app real, esto lo haría la base de datos).
    const nuevoId = db.usuarios.length > 0 ? Math.max(...db.usuarios.map(u => u.id)) + 1 : 1;
    nuevoUsuario.id = nuevoId;

    // 4. Agregamos el nuevo usuario al arreglo.
    db.usuarios.push(nuevoUsuario);

    // 5. Escribimos el arreglo actualizado de vuelta en el archivo db.json.
    writeDB(db);

    // 6. Respondemos con un código 201 (Creado) y el objeto del nuevo usuario.
    res.status(201).json(nuevoUsuario);
});

module.exports = api;