// Senhas com Argon2id
const argon2 = require('argon2');

// Nos testes o custo e menor, so para rodar mais rapido
const custo = process.env.NODE_ENV === 'test' ? { memoryCost: 1024, timeCost: 2, parallelism: 1 } : {};
const gerarHash = (senha) => argon2.hash(senha, { type: argon2.argon2id, ...custo });

let hashFalso;
// Sem hash (e-mail inexistente ou sem senha criada) confere contra um hash falso, para a resposta
// demorar o mesmo tanto e nao revelar quais e-mails tem conta.
async function conferir(hash, senha) {
  if (hash) return argon2.verify(hash, senha);
  hashFalso = hashFalso || (await gerarHash('senha-que-ninguem-usa'));
  await argon2.verify(hashFalso, senha);
  return false;
}

module.exports = { gerarHash, conferir };
