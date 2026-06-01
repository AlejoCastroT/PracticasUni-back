const db = require('../config/db');

/**
 * Obtener perfil del estudiante
 */
const getProfile = async (req, res) => {
  try {
    const idUsuario = req.usuario.id_usuario;
    const result = await db.query('SELECT * FROM estudiante WHERE id_usuario = $1', [idUsuario]);

    if (result.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Estudiante no encontrado' });
    }

    res.status(200).json({
      mensaje: 'Perfil obtenido',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ mensaje: error.message });
  }
};

/**
 * Actualizar perfil del estudiante
 */
const updateProfile = async (req, res) => {
  try {
    const idUsuario = req.usuario.id_usuario;
    
    // 1. Recibimos los datos del frontend
    const { nombre, telefono, carrera, semestre, habilidades } = req.body;

    // 2. Guardamos en la base de datos.
    // Usamos variables de fallback (||) para evitar enviar "undefined" a la base de datos.
    const result = await db.query(
      `UPDATE estudiante SET
         nombre = $1,
         telefono = $2,
         carrera = $3,
         semestre = $4,
         habilidades = $5
       WHERE id_usuario = $6
       RETURNING *`,
      [
        nombre || '', 
        telefono || '', 
        carrera || '', 
        semestre || null, // Semestre debe ser un número o nulo, no texto vacío
        habilidades || '', 
        idUsuario
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Estudiante no encontrado en la base de datos' });
    }

    res.status(200).json({
      mensaje: 'Perfil actualizado exitosamente',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    res.status(500).json({ mensaje: 'Error interno del servidor al guardar los cambios' });
  }
};

/**
 * Obtener postulaciones del estudiante
 */
const getPracticas = async (req, res) => {
  try {
    const idUsuario = req.usuario.id_usuario;

    const estudianteQuery = await db.query('SELECT id_estudiante FROM estudiante WHERE id_usuario = $1', [idUsuario]);
    if (estudianteQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Perfil de estudiante no encontrado' });
    }

    const idEstudiante = estudianteQuery.rows[0].id_estudiante;
    
    const queryText = `
      SELECT p.id_postulacion, p.estado, p.fecha_aplicacion, o.titulo, u.nombre AS empresa
      FROM postulacion p
      JOIN oferta_practica o ON p.id_oferta = o.id_oferta
      JOIN universidad u ON o.id_universidad = u.id_universidad
      WHERE p.id_estudiante = $1
      ORDER BY p.fecha_aplicacion DESC
    `;

    const postulaciones = await db.query(queryText, [idEstudiante]);

    res.status(200).json({
      mensaje: 'Postulaciones obtenidas',
      count: postulaciones.rows.length,
      data: postulaciones.rows
    });
  } catch (error) {
    console.error('Get postulaciones error:', error);
    res.status(500).json({ mensaje: error.message });
  }
};

/**
 * Obtener estadísticas del estudiante
 */
const getStats = async (req, res) => {
  try {
    const idUsuario = req.usuario.id_usuario;

    const estudianteQuery = await db.query('SELECT id_estudiante FROM estudiante WHERE id_usuario = $1', [idUsuario]);
    if (estudianteQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Perfil de estudiante no encontrado' });
    }

    const idEstudiante = estudianteQuery.rows[0].id_estudiante;

    const totalQuery = await db.query('SELECT COUNT(*) AS total FROM postulacion WHERE id_estudiante = $1', [idEstudiante]);
    const totalPostulaciones = parseInt(totalQuery.rows[0].total, 10);

    const ofertasQuery = await db.query("SELECT COUNT(*) AS total FROM oferta_practica WHERE estado = 'abierta'");
    const totalOfertasDisponibles = parseInt(ofertasQuery.rows[0].total, 10);

    res.status(200).json({
      mensaje: 'Estadísticas obtenidas',
      stats: {
        totalPracticas: totalPostulaciones,
        ofertasDisponibles: totalOfertasDisponibles
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ mensaje: error.message });
  }
};

/**
 * Obtener favoritos del estudiante
 */
const getFavoritos = async (req, res) => {
  try {
    const idUsuario = req.usuario.id_usuario;
    const estudianteQuery = await db.query('SELECT id_estudiante FROM estudiante WHERE id_usuario = $1', [idUsuario]);
    if (estudianteQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Perfil de estudiante no encontrado' });
    }

    const idEstudiante = estudianteQuery.rows[0].id_estudiante;
    
    const favoritosQuery = await db.query(
      `SELECT f.id_favorito, f.id_oferta, o.titulo, o.descripcion, o.requisitos, o.estado, f.fecha_agregado
       FROM favoritos f
       JOIN oferta_practica o ON f.id_oferta = o.id_oferta
       WHERE f.id_estudiante = $1
       ORDER BY f.fecha_agregado DESC`,
      [idEstudiante]
    );

    res.status(200).json({
      mensaje: 'Favoritos obtenidos',
      count: favoritosQuery.rows.length,
      data: favoritosQuery.rows
    });
  } catch (error) {
    console.error('Get favoritos error:', error);
    res.status(500).json({ mensaje: error.message });
  }
};

/**
 * Agregar una oferta a favoritos
 */
const addFavorito = async (req, res) => {
  try {
    const idUsuario = req.usuario.id_usuario;
    const { id_oferta } = req.body;

    if (!id_oferta) {
      return res.status(400).json({ mensaje: 'El id_oferta es obligatorio' });
    }

    const estudianteQuery = await db.query('SELECT id_estudiante FROM estudiante WHERE id_usuario = $1', [idUsuario]);
    if (estudianteQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Perfil de estudiante no encontrado' });
    }

    const idEstudiante = estudianteQuery.rows[0].id_estudiante;
    const ofertaQuery = await db.query('SELECT id_oferta FROM oferta_practica WHERE id_oferta = $1', [id_oferta]);
    if (ofertaQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Oferta no encontrada' });
    }

    const existing = await db.query(
      'SELECT id_favorito FROM favoritos WHERE id_estudiante = $1 AND id_oferta = $2',
      [idEstudiante, id_oferta]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ mensaje: 'La oferta ya está en favoritos' });
    }

    const insertResult = await db.query(
      'INSERT INTO favoritos (id_estudiante, id_oferta) VALUES ($1, $2) RETURNING *',
      [idEstudiante, id_oferta]
    );

    res.status(201).json({
      mensaje: 'Favorito agregado',
      favorito: insertResult.rows[0]
    });
  } catch (error) {
    console.error('Add favorito error:', error);
    res.status(500).json({ mensaje: error.message });
  }
};

/**
 * Eliminar una oferta de favoritos
 */
const deleteFavorito = async (req, res) => {
  try {
    const idUsuario = req.usuario.id_usuario;
    const { id_oferta } = req.params;

    const estudianteQuery = await db.query('SELECT id_estudiante FROM estudiante WHERE id_usuario = $1', [idUsuario]);
    if (estudianteQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Perfil de estudiante no encontrado' });
    }

    const idEstudiante = estudianteQuery.rows[0].id_estudiante;
    const deleteResult = await db.query(
      'DELETE FROM favoritos WHERE id_estudiante = $1 AND id_oferta = $2 RETURNING *',
      [idEstudiante, id_oferta]
    );

    if (deleteResult.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Favorito no encontrado' });
    }

    res.status(200).json({
      mensaje: 'Favorito eliminado',
      favorito: deleteResult.rows[0]
    });
  } catch (error) {
    console.error('Delete favorito error:', error);
    res.status(500).json({ mensaje: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getPracticas,
  getStats,
  getFavoritos,
  addFavorito,
  deleteFavorito
};