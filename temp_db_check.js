const db = require('./config/db');
(async () => {
  try {
    const u = await db.query('SELECT id_usuario, correo, rol FROM usuarios LIMIT 5');
    const e = await db.query('SELECT id_estudiante, id_usuario, nombre, apellido FROM estudiante LIMIT 5');
    console.log('USUARIOS', JSON.stringify(u.rows, null, 2));
    console.log('ESTUDIANTES', JSON.stringify(e.rows, null, 2));
  } catch (err) {
    console.error('ERROR', err.message);
  } finally {
    process.exit();
  }
})();
