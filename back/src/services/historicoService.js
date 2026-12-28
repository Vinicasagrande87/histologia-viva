// Registra quem fez o que. Recebe a conexao (ou transacao) para gravar junto com a alteracao.
// A descricao nao deve levar nome nem e-mail: as pessoas ficam em autor_id e usuario_id.
async function registrar(conexao, { autorId = null, usuarioId = null, acao, descricao }) {
  await conexao('historico').insert({ autor_id: autorId, usuario_id: usuarioId, acao, descricao });
}

module.exports = { registrar };
