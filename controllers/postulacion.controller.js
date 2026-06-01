// controllers/postulacion.controller.js
const db = require('../config/db');

const aplicarOferta = async (req, res) => {
    // Recibimos el ID de la oferta a la que el estudiante quiere aplicar
    const { id_oferta } = req.body; 
    const id_usuario = req.usuario.id_usuario; // Viene del token

    try {
        // 1. Buscar el id_estudiante asociado al usuario logueado
        const estudianteQuery = await db.query('SELECT id_estudiante FROM estudiante WHERE id_usuario = $1', [id_usuario]);
        
        if (estudianteQuery.rows.length === 0) {
            return res.status(404).json({ mensaje: 'Perfil de estudiante no encontrado. Por favor, completa tu perfil primero.' });
        }

        const id_estudiante = estudianteQuery.rows[0].id_estudiante;

        // 2. Verificar que la oferta exista y esté 'abierta'
        const ofertaQuery = await db.query('SELECT estado FROM oferta_practica WHERE id_oferta = $1', [id_oferta]);
        
        if (ofertaQuery.rows.length === 0) {
            return res.status(404).json({ mensaje: 'La oferta no existe.' });
        }
        if (ofertaQuery.rows[0].estado !== 'abierta') {
            return res.status(400).json({ mensaje: 'Esta oferta ya no está disponible para aplicar.' });
        }

        // 3. Evitar postulaciones duplicadas
        const aplicacionPrevia = await db.query(
            'SELECT * FROM postulacion WHERE id_oferta = $1 AND id_estudiante = $2',
            [id_oferta, id_estudiante]
        );

        if (aplicacionPrevia.rows.length > 0) {
            return res.status(400).json({ mensaje: 'Ya te has postulado a esta oferta anteriormente.' });
        }

        // 4. Registrar la postulación oficial
        const nuevaPostulacion = await db.query(
            `INSERT INTO postulacion (id_oferta, id_estudiante, estado) 
             VALUES ($1, $2, 'pendiente') RETURNING *`,
            [id_oferta, id_estudiante]
        );

        res.status(201).json({
            mensaje: 'Postulación enviada con éxito',
            postulacion: nuevaPostulacion.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al procesar la postulación' });
    }
};

module.exports = {
    aplicarOferta
};