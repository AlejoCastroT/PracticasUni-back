// routes/postulacion.routes.js
const express = require('express');
const router = express.Router();
const { aplicarOferta } = require('../controllers/postulacion.controller');
const { verificarToken, verificarRol } = require('../middleware/auth.middleware');

// POST /api/postulaciones/aplicar -> Protegido para que solo aplique el rol 'estudiante'
router.post('/aplicar', verificarToken, verificarRol(['estudiante']), aplicarOferta);

module.exports = router;