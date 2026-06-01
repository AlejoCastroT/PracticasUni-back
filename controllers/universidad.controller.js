const db = require('../config/db');

/**
 * Crear oferta de práctica para la universidad logueada
 */
const crearOferta = async (req, res) => {
  const { titulo, descripcion, requisitos } = req.body;
  const id_usuario = req.usuario.id_usuario;

  try {
    const uniQuery = await db.query('SELECT id_universidad FROM universidad WHERE id_usuario = $1', [id_usuario]);
    if (uniQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Perfil de universidad no encontrado. Asegúrate de completar tu perfil.' });
    }

    const id_universidad = uniQuery.rows[0].id_universidad;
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
    console.error('Error al crear oferta:', error);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

/**
 * Obtener las ofertas de la universidad logueada
 */
const getMisOfertas = async (req, res) => {
  const id_usuario = req.usuario.id_usuario;

  try {
    const uniQuery = await db.query('SELECT id_universidad FROM universidad WHERE id_usuario = $1', [id_usuario]);
    if (uniQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Perfil de universidad no encontrado.' });
    }

    const id_universidad = uniQuery.rows[0].id_universidad;
    const ofertas = await db.query(
      `SELECT o.*, 
        (SELECT COUNT(*) FROM postulacion p WHERE p.id_oferta = o.id_oferta) AS postulaciones_count
       FROM oferta_practica o
       WHERE o.id_universidad = $1
       ORDER BY o.fecha_publicacion DESC`,
      [id_universidad]
    );

    res.status(200).json({
      mensaje: 'Ofertas obtenidas',
      count: ofertas.rows.length,
      data: ofertas.rows
    });
  } catch (error) {
    console.error('Error al obtener ofertas de la universidad:', error);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

/**
 * Obtener postulantes de una oferta específica
 */
const getPostulantesPorOferta = async (req, res) => {
  const { id_oferta } = req.params;
  const id_usuario = req.usuario.id_usuario;

  try {
    const uniQuery = await db.query('SELECT id_universidad FROM universidad WHERE id_usuario = $1', [id_usuario]);
    if (uniQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Perfil de universidad no encontrado.' });
    }

    const id_universidad = uniQuery.rows[0].id_universidad;
    const ofertaQuery = await db.query(
      'SELECT * FROM oferta_practica WHERE id_oferta = $1 AND id_universidad = $2',
      [id_oferta, id_universidad]
    );

    if (ofertaQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Oferta no encontrada o no tienes permiso para verla.' });
    }

    const postulantes = await db.query(
      `SELECT p.id_postulacion, p.estado, p.fecha_aplicacion,
              e.id_estudiante, e.nombre, e.apellido, u.correo
       FROM postulacion p
       JOIN estudiante e ON p.id_estudiante = e.id_estudiante
       JOIN usuarios u ON e.id_usuario = u.id_usuario
       WHERE p.id_oferta = $1`,
      [id_oferta]
    );

    res.status(200).json({
      mensaje: 'Postulantes obtenidos',
      count: postulantes.rows.length,
      data: postulantes.rows
    });
  } catch (error) {
    console.error('Error al obtener postulantes:', error);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

/**
 * Actualizar estado de una postulación
 */
const actualizarEstadoPostulacion = async (req, res) => {
  const { id_postulacion } = req.params;
  const { estado } = req.body;
  const id_usuario = req.usuario.id_usuario;

  try {
    const uniQuery = await db.query('SELECT id_universidad FROM universidad WHERE id_usuario = $1', [id_usuario]);
    if (uniQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Perfil de universidad no encontrado.' });
    }

    const id_universidad = uniQuery.rows[0].id_universidad;
    const postulacionQuery = await db.query(
      `SELECT p.*
       FROM postulacion p
       JOIN oferta_practica o ON p.id_oferta = o.id_oferta
       WHERE p.id_postulacion = $1 AND o.id_universidad = $2`,
      [id_postulacion, id_universidad]
    );

    if (postulacionQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Postulación no encontrada o no tienes permiso para cambiar su estado.' });
    }

    const updated = await db.query(
      'UPDATE postulacion SET estado = $1 WHERE id_postulacion = $2 RETURNING *',
      [estado, id_postulacion]
    );

    res.status(200).json({
      mensaje: 'Estado de postulación actualizado',
      postulacion: updated.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar estado de postulación:', error);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

/**
 * Obtener estadísticas de ofertas de la universidad
 */
const getEstadisticas = async (req, res) => {
  const id_usuario = req.usuario.id_usuario;

  try {
    const uniQuery = await db.query('SELECT id_universidad FROM universidad WHERE id_usuario = $1', [id_usuario]);
    if (uniQuery.rows.length === 0) return res.status(404).json({ mensaje: 'Perfil no encontrado.' });

    const id_universidad = uniQuery.rows[0].id_universidad;

    const stats = await db.query(
      `SELECT
        COUNT(DISTINCT o.id_oferta) as total_ofertas,
        COUNT(DISTINCT CASE WHEN o.estado = 'abierta' THEN o.id_oferta END) as ofertas_abiertas,
        COUNT(DISTINCT p.id_postulacion) as total_postulaciones,
        COUNT(DISTINCT CASE WHEN p.estado = 'pendiente' THEN p.id_postulacion END) as pendientes,
        COUNT(DISTINCT CASE WHEN p.estado = 'aceptado' THEN p.id_postulacion END) as aceptados,
        COUNT(DISTINCT CASE WHEN p.estado = 'rechazado' THEN p.id_postulacion END) as rechazados
       FROM oferta_practica o
       LEFT JOIN postulacion p ON o.id_oferta = p.id_oferta
       WHERE o.id_universidad = $1`,
      [id_universidad]
    );

    res.status(200).json({ data: stats.rows[0] });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

/**
 * Editar una oferta existente
 */
const editarOferta = async (req, res) => {
  const { id_oferta } = req.params;
  const { titulo, descripcion, requisitos, estado } = req.body;
  const id_usuario = req.usuario.id_usuario;

  try {
    const uniQuery = await db.query('SELECT id_universidad FROM universidad WHERE id_usuario = $1', [id_usuario]);
    if (uniQuery.rows.length === 0) return res.status(404).json({ mensaje: 'Perfil no encontrado.' });

    const id_universidad = uniQuery.rows[0].id_universidad;
    const ofertaQuery = await db.query(
      'SELECT * FROM oferta_practica WHERE id_oferta = $1 AND id_universidad = $2',
      [id_oferta, id_universidad]
    );

    if (ofertaQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Oferta no encontrada o no tienes permiso para editarla.' });
    }

    const result = await db.query(
      `UPDATE oferta_practica
       SET titulo = $1, descripcion = $2, requisitos = $3, estado = $4
       WHERE id_oferta = $5
       RETURNING *`,
      [titulo, descripcion, requisitos, estado, id_oferta]
    );

    res.status(200).json({
      mensaje: 'Oferta actualizada con éxito',
      oferta: result.rows[0]
    });
  } catch (error) {
    console.error('Error al editar oferta:', error);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

/**
 * Eliminar una oferta
 */
/**
 * Cambiar estado de oferta a cerrada (soft delete)
 */
const eliminarOferta = async (req, res) => {
  const { id_oferta } = req.params;
  const id_usuario = req.usuario.id_usuario;

  try {
    const uniQuery = await db.query('SELECT id_universidad FROM universidad WHERE id_usuario = $1', [id_usuario]);
    if (uniQuery.rows.length === 0) return res.status(404).json({ mensaje: 'Perfil no encontrado.' });

    const id_universidad = uniQuery.rows[0].id_universidad;

    const ofertaQuery = await db.query(
      'SELECT * FROM oferta_practica WHERE id_oferta = $1 AND id_universidad = $2',
      [id_oferta, id_universidad]
    );

    if (ofertaQuery.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Oferta no encontrada.' });
    }

    const result = await db.query(
      'UPDATE oferta_practica SET estado = $1 WHERE id_oferta = $2 RETURNING *',
      ['cerrada', id_oferta]
    );

    res.status(200).json({ 
      mensaje: 'Oferta cerrada con éxito',
      oferta: result.rows[0]
    });
  } catch (error) {
    console.error('Error al cerrar oferta:', error);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

/**
 * Obtener perfil de la universidad
 */
const getPerfilUniversidad = async (req, res) => {
  const id_usuario = req.usuario.id_usuario;

  try {
    const result = await db.query(
      'SELECT * FROM universidad WHERE id_usuario = $1',
      [id_usuario]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Perfil no encontrado.' });
    }

    res.status(200).json({ data: result.rows[0] });
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

/**
 * Actualizar perfil de la universidad
 */
const actualizarPerfilUniversidad = async (req, res) => {
  const { nombre, descripcion, ubicacion, telefono } = req.body;
  const id_usuario = req.usuario.id_usuario;

  try {
    const result = await db.query(
      `UPDATE universidad 
       SET nombre = $1, descripcion = $2, ubicacion = $3, telefono = $4
       WHERE id_usuario = $5
       RETURNING *`,
      [nombre, descripcion, ubicacion, telefono, id_usuario]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Perfil no encontrado.' });
    }

    res.status(200).json({
      mensaje: 'Perfil actualizado con éxito',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

module.exports = {
  crearOferta,
  getMisOfertas,
  getPostulantesPorOferta,
  actualizarEstadoPostulacion,
  getEstadisticas,
  editarOferta,
  eliminarOferta,
  getPerfilUniversidad,
  actualizarPerfilUniversidad
};
