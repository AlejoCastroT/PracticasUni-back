// routes/auth.routes.js
const express = require('express');
const router = express.Router();
const { registrarUsuario, loginUsuario } = require('../controllers/auth.controller');

// Ruta para registrar: POST /api/auth/registro
router.post('/registro', registrarUsuario);

// Ruta para loguear: POST /api/auth/login
router.post('/login', loginUsuario);

module.exports = router;