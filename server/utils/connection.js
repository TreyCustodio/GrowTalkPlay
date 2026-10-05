import 'dotenv/config';
import mysql from 'mysql2/promise';

/**
 * ========================================
 * ============= Connection ===============
 * Establish a connection to the database
 * using the dotenv configuration.
 * ========================================
 */
const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

export {connection}