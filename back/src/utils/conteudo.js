// Imagens do atlas: ficam fora do site publico e do Git, e so saem pela API para quem tem acesso
const path = require('path');

// Na Vercel nao ha disco proprio: PASTA_CONTEUDO=acervo-aberto usa as imagens que vao junto com o codigo
const PASTA_CONTEUDO = path.join(__dirname, '../..', process.env.PASTA_CONTEUDO || 'conteudo');

module.exports = { PASTA_CONTEUDO };
