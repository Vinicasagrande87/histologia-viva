// Configuracao do Knex: como conectar ao banco em cada ambiente
require('dotenv').config({ path: require('path').join(__dirname, '.env'), quiet: true });
const path = require('path');

const pastas = {
  migrations: { directory: path.join(__dirname, 'migrations') },
  seeds: { directory: path.join(__dirname, 'seeds') },
};

module.exports = {
  // Dia a dia: SQLite em arquivo, sem instalar servidor de banco.
  // DB_ARQUIVO permite usar outro arquivo (o teste de navegador usa um separado).
  development: {
    client: 'better-sqlite3',
    connection: { filename: process.env.DB_ARQUIVO || path.join(__dirname, 'data', 'dev.sqlite3') },
    useNullAsDefault: true,
    ...pastas,
  },

  // Testes automatizados: banco em memoria, nunca toca no de desenvolvimento
  test: {
    client: 'better-sqlite3',
    connection: { filename: ':memory:' },
    useNullAsDefault: true,
    ...pastas,
  },

  // Producao: Postgres, com conexao criptografada e certificado conferido
  production: {
    client: 'pg',
    connection: { connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: true } },
    pool: { min: 0, max: 5 },
    ...pastas,
  },
};
