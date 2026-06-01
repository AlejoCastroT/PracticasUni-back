const express = require('express');
const router = express.Router();
const estudianteController = require('../controllers/estudiante.controller');
const { verificarToken, verificarRol } = require('../middleware/auth.middleware');

// Todos los endpoints requieren autenticación y rol de estudiante
router.use(verificarToken, verificarRol(['estudiante']));

/**
 * GET /api/estudiante/profile
 * Obtener perfil del estudiante
 */
router.get('/profile', estudianteController.getProfile);

/**
 * PUT /api/estudiante/profile
 * Actualizar perfil del estudiante
 */
router.put('/profile', estudianteController.updateProfile);

/**
 * GET /api/estudiante/practicas
 * Obtener todas las prácticas del estudiante
 */
router.get('/practicas', estudianteController.getPracticas);

/**
 * GET /api/estudiante/favoritos
 * Obtener los favoritos del estudiante
 */
router.get('/favoritos', estudianteController.getFavoritos);

/**
 * POST /api/estudiante/favoritos
 * Agregar una oferta a favoritos
 */
router.post('/favoritos', estudianteController.addFavorito);

/**
 * DELETE /api/estudiante/favoritos/:id_oferta
 * Eliminar una oferta de favoritos
 */
router.delete('/favoritos/:id_oferta', estudianteController.deleteFavorito);

/**
 * GET /api/estudiante/stats
 * Obtener estadísticas del estudiante
 */
router.get('/stats', estudianteController.getStats);

module.exports = router;
