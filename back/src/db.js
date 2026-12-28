// Conexao unica com o banco, usada em toda a aplicacao
const knex = require('knex');
const { types } = require('pg');
const configuracao = require('../knexfile');

types.setTypeParser(1082, (valor) => valor); // DATE do Postgres como "AAAA-MM-DD", igual ao SQLite

module.exports = knex(configuracao[process.env.NODE_ENV || 'development']);
