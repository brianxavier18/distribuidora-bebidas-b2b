const { Pool } = require('pg');
// Carrega as variáveis de ambiente do arquivo .env
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER || 'seu_usuario',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'distribuidora_db',
  password: process.env.DB_PASSWORD || 'sua_senha',
  port: parseInt(process.env.DB_PORT || '5432', 10),
});

module.exports = pool;
