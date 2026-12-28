// Configuracao do Knex: como conectar ao banco em cada ambiente
require('dotenv').config({ path: require('path').join(__dirname, '.env'), quiet: true });
const fs = require('fs');
const path = require('path');

const pastas = {
  migrations: { directory: path.join(__dirname, 'migrations') },
  seeds: { directory: path.join(__dirname, 'seeds') },
};

// Postgres do Supabase, com conexao criptografada e certificado conferido.
// Porta 6543 (transaction pooler) para o site na Vercel; 5432 (session pooler) para migrations.
const postgres = (url) => ({
  client: 'pg',
  connection: { connectionString: url, ssl: { rejectUnauthorized: true, ca: fs.readFileSync(path.join(__dirname, 'supabase-ca.crt'), 'utf8') } },
  pool: { min: 0, max: 3 },
  ...pastas,
});

module.exports = {
  // Dia a dia: SQLite em arquivo, sem instalar servidor de banco.
  // DB_ARQUIVO permite usar outro arquivo (o teste de navegador usa um separado).
  development: {
    client: 'better-sqlite3',
    connection: { filename: process.env.DB_ARQUIVO || path.join(__dirname, 'data', 'dev.sqlite3') },
    useNullAsDefault: true,
    ...pastas,
  },

  // Testes automatizados: banco em memoria, nunca toca no de desenvolvimento.
  // TESTE_DATABASE_URL roda os mesmos testes no Postgres. ELES APAGAM TUDO: use um banco so para isso.
  test: process.env.TESTE_DATABASE_URL ? postgres(process.env.TESTE_DATABASE_URL) : {
    client: 'better-sqlite3',
    connection: { filename: ':memory:' },
    useNullAsDefault: true,
    ...pastas,
  },

  production: postgres(process.env.DATABASE_URL),
};
