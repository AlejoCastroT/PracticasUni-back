const express = require('express');
const router = express.Router();
const universidadController = require('../controllers/universidad.controller');
const { verificarToken, verificarRol } = require('../middleware/auth.middleware');

router.use(verificarToken, verificarRol(['universidad']));

router.post('/ofertas', universidadController.crearOferta);
router.get('/ofertas', universidadController.getMisOfertas);
router.get('/ofertas/:id_oferta/postulantes', universidadController.getPostulantesPorOferta);
router.put('/postulaciones/:id_postulacion/estado', universidadController.actualizarEstadoPostulacion);

// Nuevas rutas
router.get('/estadisticas', universidadController.getEstadisticas);
router.put('/ofertas/:id_oferta', universidadController.editarOferta);
router.delete('/ofertas/:id_oferta', universidadController.eliminarOferta);
router.get('/perfil', universidadController.getPerfilUniversidad);
router.put('/perfil', universidadController.actualizarPerfilUniversidad);

module.exports = router;