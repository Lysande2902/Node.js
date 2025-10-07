const express = require('express');
const fs = require('fs');
const path = require('path');
const api = express.Router();

// Construimos la ruta al archivo de base de datos JSON.
const dbPath = path.join(__dirname, '..', 'db.json');

// --- FUNCIONES AUXILIARES PARA MANEJAR EL JSON DB ---
const readDB = () => {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
};

const writeDB = (data) => {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
};

// --- ENDPOINTS CRUD ---

/**
 * @endpoint GET /api/usuarios
 * @description READ: Obtiene todos los usuarios. Permite filtrar por nombre y/o edad usando query params.
 * Ejemplos: /api/usuarios?nombre=John  |  /api/usuarios?edad=30
 */
api.get('/usuarios', (req, res) => {
    const db = readDB();
    let resultado = db.usuarios;
    const { nombre, edad } = req.query;

    if (nombre) {
        resultado = resultado.filter(u => u.nombre.toLowerCase().includes(nombre.toLowerCase()));
    }
    if (edad) {
        resultado = resultado.filter(u => u.edad === parseInt(edad));
    }

    res.json(resultado);
});

/**
 * @endpoint GET /api/usuarios/:id
 * @description READ: Obtiene un único usuario por su ID.
 */
api.get('/usuarios/:id', (req, res) => {
    const db = readDB();
    const userId = parseInt(req.params.id);
    const usuario = db.usuarios.find(u => u.id === userId);

    if (usuario) {
        res.json(usuario);
    } else {
        res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }
});

/**
 * @endpoint POST /api/usuarios
 * @description CREATE: Agrega un nuevo usuario a la base de datos.
 */
api.post('/usuarios', (req, res) => {
    const db = readDB();
    const nuevoUsuario = req.body;

    // Asignar un nuevo ID autoincremental.
    const nuevoId = db.usuarios.length > 0 ? Math.max(...db.usuarios.map(u => u.id)) + 1 : 1;
    nuevoUsuario.id = nuevoId;

    db.usuarios.push(nuevoUsuario);
    writeDB(db); // Guardamos los cambios en el archivo.

    res.status(201).json(nuevoUsuario);
});

/**
 * @endpoint PUT /api/usuarios/:id
 * @description UPDATE: Actualiza la información de un usuario existente.
 */
api.put('/usuarios/:id', (req, res) => {
    const db = readDB();
    const userId = parseInt(req.params.id);
    const usuarioIndex = db.usuarios.findIndex(u => u.id === userId);

    if (usuarioIndex !== -1) {
        // Obtenemos los datos a actualizar del body.
        const updatedInfo = req.body;
        // Fusionamos el usuario existente con la nueva información.
        // El ID no se puede cambiar, por eso lo mantenemos.
        db.usuarios[usuarioIndex] = { ...db.usuarios[usuarioIndex], ...updatedInfo };
        
        writeDB(db); // Guardamos los cambios.
        res.json(db.usuarios[usuarioIndex]);
    } else {
        res.status(404).json({ mensaje: 'Usuario no encontrado para actualizar' });
    }
});


/**
 * @endpoint DELETE /api/usuarios/:id
 * @description DELETE: Elimina un usuario de la base de datos.
 */
api.delete('/usuarios/:id', (req, res) => {
    const db = readDB();
    const userId = parseInt(req.params.id);
    const usuarioIndex = db.usuarios.findIndex(u => u.id === userId);

    if (usuarioIndex !== -1) {
        // Usamos splice para remover el usuario del arreglo.
        const [usuarioEliminado] = db.usuarios.splice(usuarioIndex, 1);
        writeDB(db); // Guardamos los cambios.
        res.json({ mensaje: 'Usuario eliminado exitosamente', usuario: usuarioEliminado });
    } else {
        res.status(404).json({ mensaje: 'Usuario no encontrado para eliminar' });
    }
});

module.exports = api;