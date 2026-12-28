// Limite de tentativas guardado no banco, para valer mesmo com varias instancias da API.
const db = require('../db');

const desde = (minutos) => new Date(Date.now() - minutos * 60 * 1000);

async function contar(chave, janelaMinutos) {
  const linha = await db('tentativas_acesso').where({ chave }).where('criado_em', '>=', desde(janelaMinutos)).count({ total: '*' }).first();
  return Number(linha.total);
}

async function registrar(chave) {
  await db('tentativas_acesso').insert({ chave, criado_em: new Date() });
  // de vez em quando apaga o que passou de 1 dia, para nao acumular e-mails e IPs
  if (Math.random() < 0.05) await db('tentativas_acesso').where('criado_em', '<', desde(24 * 60)).del();
}

const limpar = (chave) => db('tentativas_acesso').where({ chave }).del();

// Middleware: conta cada requisicao por IP; acima do maximo responde 429
function limitar({ prefixo, maximo, janelaMinutos }) {
  return async (req, res, next) => {
    const chave = `${prefixo}:${req.ip}`;
    if ((await contar(chave, janelaMinutos)) >= maximo) {
      res.set('Retry-After', String(janelaMinutos * 60));
      return res.status(429).json({ erro: `Muitas tentativas. Aguarde ${janelaMinutos} minutos e tente de novo.` });
    }
    await registrar(chave);
    return next();
  };
}

module.exports = { limitar, contar, registrar, limpar };
