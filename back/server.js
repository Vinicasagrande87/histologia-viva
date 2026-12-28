// Ponto de entrada da API: sobe o servidor HTTP
require('dotenv').config({ path: require('path').join(__dirname, '.env'), quiet: true });
const { conferirSegredo } = require('./src/utils/token');

conferirSegredo(); // sem um JWT_SECRET forte a API nem sobe
const app = require('./src/app');

const porta = process.env.PORT || 3000;
app.listen(porta, () => console.log(`Histologia Viva em http://localhost:${porta}`));
