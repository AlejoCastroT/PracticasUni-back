// controllers/practica.controller.js
const db = require('../config/db');

// 1. PUBLICAR OFERTA (Solo Universidad)
const crearOferta = async (req, res) => {
    const { titulo, descripcion, requisitos } = req.body;
    
    try {
        // LO MOVIMOS AQUÍ ADENTRO:
        const id_usuario = req.usuario.id_usuario; 

        // Primero, necesitamos averiguar el id_universidad...
        const uniQuery = await db.query('SELECT id_universidad FROM universidad WHERE id_usuario = $1', [id_usuario]);
        
        if (uniQuery.rows.length === 0) {
            return res.status(404).json({ mensaje: 'Perfil de universidad no encontrado. Asegúrate de completar tu perfil.' });
        }
        
        const id_universidad = uniQuery.rows[0].id_universidad;

        // Insertar la oferta en la base de datos
        const nuevaOferta = await db.query(
            `INSERT INTO oferta_practica (id_universidad, titulo, descripcion, requisitos) 
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [id_universidad, titulo, descripcion, requisitos]
        );

        res.status(201).json({
            mensaje: 'Oferta de práctica publicada con éxito',
            oferta: nuevaOferta.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al publicar la oferta' });
    }
};

// 2. VER OFERTAS (Para que los Estudiantes las vean)
const obtenerOfertas = async (req, res) => {
    try {
        // Traemos las ofertas junto con el nombre de la universidad que la publica
        const queryText = `
            SELECT o.*, u.nombre AS nombre_universidad 
            FROM oferta_practica o
            JOIN universidad u ON o.id_universidad = u.id_universidad
            WHERE o.estado = 'abierta'
            ORDER BY o.fecha_publicacion DESC
        `;
        const ofertas = await db.query(queryText);
        
        res.status(200).json(ofertas.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener las ofertas' });
    }
};

module.exports = {
    crearOferta,
    obtenerOfertas
};