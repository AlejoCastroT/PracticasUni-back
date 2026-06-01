// config/db.js
const { Pool } = require('pg');
require('dotenv').config();

// Creamos un pool de conexiones usando las variables del archivo .env
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// Verificar la conexión inicial al arrancar
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('❌ Error al conectar a PostgreSQL:', err.message);
    } else {
        console.log('✅ Conexión exitosa a la base de datos PostgreSQL');
    }
});

// Exportamos un método query genérico para usarlo en los controladores
module.exports = {
    query: (text, params) => pool.query(text, params),
};