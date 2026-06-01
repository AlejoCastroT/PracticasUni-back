const bcrypt = require('bcrypt');
const db = require('../config/db');
const { generarToken } = require('../utils/jwt');

// 1. REGISTRO DE USUARIO
const registrarUsuario = async (req, res) => {
    // 💡 CORRECCIÓN 1: Recibimos el 'nombre' que manda tu frontend
    const { nombre, correo, password, rol } = req.body;

    try {
        // Verificar si el correo ya existe
        const usuarioExistente = await db.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
        if (usuarioExistente.rows.length > 0) {
            return res.status(400).json({ mensaje: 'El correo ya está registrado' });
        }

        // Encriptar la contraseña
        const salt = await bcrypt.genSalt(10);
        const passwordEncriptada = await bcrypt.hash(password, salt);

        // Guardar el nuevo usuario en la base de datos
        const nuevoUsuario = await db.query(
            'INSERT INTO usuarios (correo, password, rol) VALUES ($1, $2, $3) RETURNING id_usuario, correo, rol',
            [correo, passwordEncriptada, rol]
        );

        const idUsuario = nuevoUsuario.rows[0].id_usuario;

        // 💡 CORRECCIÓN 2: Creamos el perfil dependiendo del rol
        if (rol === 'estudiante') {
            await db.query(
                `INSERT INTO estudiante (id_usuario, nombre, apellido, documento, carrera, semestre, estado_practica)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [idUsuario, nombre, '', '', '', 0, 'buscando']
            );
        } else if (rol === 'universidad') {
            // Creamos el registro en la tabla universidad
            // Asumo que tu tabla 'universidad' tiene al menos las columnas 'id_usuario' y 'nombre'
            await db.query(
                `INSERT INTO universidad (id_usuario, nombre)
                 VALUES ($1, $2)`,
                [idUsuario, nombre]
            );
        }

        res.status(201).json({
            mensaje: 'Usuario creado exitosamente',
            usuario: nuevoUsuario.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al registrar el usuario' });
    }
};

// 2. INICIO DE SESIÓN (LOGIN)
const loginUsuario = async (req, res) => {
    const { correo, password } = req.body;

    try {
        // Buscar si el usuario existe
        const resultado = await db.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
        if (resultado.rows.length === 0) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas' });
        }

        const usuario = resultado.rows[0];

        // Comparar la contraseña enviada con la encriptada en la base de datos
        const passwordValida = await bcrypt.compare(password, usuario.password);
        if (!passwordValida) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas' });
        }

        // Generar el Token
        const token = generarToken(usuario);

        res.status(200).json({
            mensaje: 'Login exitoso',
            token,
            usuario: {
                id_usuario: usuario.id_usuario,
                correo: usuario.correo,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al iniciar sesión' });
    }
};

module.exports = {
    registrarUsuario,
    loginUsuario
};