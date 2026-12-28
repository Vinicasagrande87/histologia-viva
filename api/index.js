// Entrada da API na Vercel: a mesma aplicacao Express, sem abrir porta
const { conferirSegredo } = require('../back/src/utils/token');

conferirSegredo(); // sem um JWT_SECRET forte a API nem sobe
module.exports = require('../back/src/app');
