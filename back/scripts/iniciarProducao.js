// Prepara um banco vazio de producao: orgaos e o primeiro administrador. Nao apaga nem sobrescreve nada.
// Uso: ADMIN_NOME, ADMIN_EMAIL e ADMIN_SENHA no ambiente, e npm run iniciar:producao
const db = require('../src/db');
const { gerarHash } = require('../src/services/senhaService');
const { ORGAOS } = require('./orgaos');

async function iniciar() {
  const { ADMIN_NOME, ADMIN_EMAIL, ADMIN_SENHA } = process.env;
  if (!ADMIN_NOME || !ADMIN_EMAIL || (ADMIN_SENHA || '').length < 12) throw new Error('Defina ADMIN_NOME, ADMIN_EMAIL e ADMIN_SENHA (12 caracteres ou mais)');
  await db.transaction(async (trx) => {
    if (!(await trx('orgaos').first('id'))) {
      await trx('orgaos').insert(ORGAOS.map(([slug, nome], i) => ({ slug, nome, ordem: i + 1, publicado: slug === 'rim' })));
    }
    if (await trx('usuarios').where({ papel: 'administrador' }).first('id')) return console.log('Já existe administrador: mantido');
    await trx('usuarios').insert({ nome: ADMIN_NOME, email: ADMIN_EMAIL.toLowerCase(), senha_hash: await gerarHash(ADMIN_SENHA), papel: 'administrador' });
    console.log('Administrador criado');
  });
}

iniciar()
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(() => db.destroy());
