const express = require('express');
const user_routes = require('./routes/UserRoute');

const app = express();

// Middleware para poder recibir y procesar JSON
app.use(express.json());

// Rutas
app.use('/api', user_routes);

const PORT = 3001; // Usamos un puerto diferente para no chocar con el otro proyecto
app.listen(PORT, () => {
  console.log(`Servidor de práctica iniciado en el puerto ${PORT}`);
});
