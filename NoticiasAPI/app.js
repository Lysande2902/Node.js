// Importamos express para crear el servidor
const express = require('express');

// Importamos las rutas de cada módulo
const authRoutes = require('./routes/auth');
const newsRoutes = require('./routes/news');
const categoriesRoutes = require('./routes/categories');
const statesRoutes = require('./routes/states');
const usersRoutes = require('./routes/users');

// Creamos una instancia de express
const app = express();

// Middleware para que el servidor entienda JSON en el cuerpo de las peticiones
app.use(express.json());

// Montamos las rutas en el path /api
// Todas las rutas definidas en authRoutes estarán bajo /api/auth
app.use('/api/auth', authRoutes);
// Todas las rutas definidas en newsRoutes estarán bajo /api/news
app.use('/api/news', newsRoutes);
// Todas las rutas definidas en categoriesRoutes estarán bajo /api/categories
app.use('/api/categories', categoriesRoutes);
// Todas las rutas definidas en statesRoutes estarán bajo /api/states
app.use('/api/states', statesRoutes);
// Todas las rutas definidas en usersRoutes estarán bajo /api/users
app.use('/api/users', usersRoutes);

// Definimos el puerto en el que correrá el servidor
const PORT = process.env.PORT || 3002;

// Iniciamos el servidor
app.listen(PORT, () => {
  console.log(`Servidor iniciado en el puerto ${PORT}`);
});