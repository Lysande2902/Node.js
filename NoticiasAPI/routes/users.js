const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// --- Funciones auxiliares para interactuar con la base de datos (db.json) ---
const dbPath = path.join(__dirname, '..', 'db.json');

const readDB = () => {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
};

const writeDB = (data) => {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
};

// --- Lógica del controlador ---
const userController = {
    getAllUsers: (req, res) => {
        try {
            const db = readDB();
            res.json(db.users);
        } catch (error) {
            res.status(500).json({ mensaje: "Error al leer la base de datos." });
        }
    },
    getUserById: (req, res) => {
        const db = readDB();
        const userId = parseInt(req.params.id);
        const usuario = db.users.find(u => u.id === userId);

        if (usuario) {
            res.json(usuario);
        } else {
            res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }
    },
    createUser: (req, res) => {
        const db = readDB();
        const nuevoUsuario = req.body;

        // Lógica simple para un ID autoincremental
        const nuevoId = db.users.length > 0 ? Math.max(...db.users.map(u => u.id)) + 1 : 1;
        nuevoUsuario.id = nuevoId;

        // Campos de auditoría básicos
        nuevoUsuario.FechaAlta = new Date().toISOString();
        // En un sistema real, UserAlta vendría del usuario autenticado.
        nuevoUsuario.UserAlta = "System"; 

        db.users.push(nuevoUsuario);
        writeDB(db);

        res.status(201).json(nuevoUsuario);
    },
    updateUser: (req, res) => {
        const db = readDB();
        const userId = parseInt(req.params.id);
        const userIndex = db.users.findIndex(u => u.id === userId);

        if (userIndex !== -1) {
            const updatedInfo = req.body;
            // Fusionamos el usuario existente con la nueva información, manteniendo el ID original.
            db.users[userIndex] = { ...db.users[userIndex], ...updatedInfo };
            
            // Opcional: Añadir campo de auditoría para la modificación
            db.users[userIndex].FechaModificacion = new Date().toISOString();

            writeDB(db);
            res.json(db.users[userIndex]);
        } else {
            res.status(404).json({ mensaje: 'Usuario no encontrado para actualizar' });
        }
    },
    deleteUser: (req, res) => {
        const db = readDB();
        const userId = parseInt(req.params.id);
        const userIndex = db.users.findIndex(u => u.id === userId);

        if (userIndex !== -1) {
            const [usuarioEliminado] = db.users.splice(userIndex, 1);
            writeDB(db);
            res.json({ mensaje: 'Usuario eliminado exitosamente', usuario: usuarioEliminado });
        } else {
            res.status(404).json({ mensaje: 'Usuario no encontrado para eliminar' });
        }
    }
};

router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.post('/', userController.createUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;
