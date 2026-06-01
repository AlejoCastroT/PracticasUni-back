// routes/practica.routes.js
const express = require('express');
const router = express.Router();
const { crearOferta, obtenerOfertas } = require('../controllers/practica.controller');
const { verificarToken, verificarRol } = require('../middleware/auth.middleware');

// Ambas rutas requieren estar logueados (verificarToken)

// POST /api/practicas/ofertas -> Solo el rol 'universidad' puede crear ofertas
router.post('/ofertas', verificarToken, verificarRol(['universidad']), crearOferta);

// GET /api/practicas/ofertas -> Cualquier usuario logueado (ej. estudiante) puede verlas
router.get('/ofertas', verificarToken, obtenerOfertas);

module.exports = router;