// utils/jwt.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

const generarToken = (usuario) => {
    // Guardamos el ID y el rol dentro del token para saber quién está haciendo las peticiones luego
    return jwt.sign(
        { id_usuario: usuario.id_usuario, rol: usuario.rol }, 
        process.env.JWT_SECRET, 
        { expiresIn: '30d' } // El token durará 30 días
    );
};

module.exports = { generarToken };