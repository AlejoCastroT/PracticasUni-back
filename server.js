const express = require('express');
require('dotenv').config();
const db = require('./config/db'); 

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json()); 

const authRoutes = require('./routes/auth.routes');
const practicaRoutes = require('./routes/practica.routes');
const postulacionRoutes = require('./routes/postulacion.routes');
const universidadRoutes = require('./routes/universidad.routes');

// --- NUEVO: Importar las rutas del estudiante ---
const estudianteRoutes = require('./routes/estudiante.routes'); 

app.use('/api/auth', authRoutes);
app.use('/api/practicas', practicaRoutes);
app.use('/api/postulaciones', postulacionRoutes);

// --- NUEVO: Usar las rutas del estudiante ---
app.use('/api/estudiante', estudianteRoutes); 
app.use('/api/universidad', universidadRoutes);

app.listen(PORT, () => {
    console.log(`🚀 Servidor escuchando en el puerto ${PORT}`);
});