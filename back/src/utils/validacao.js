// Leitura e validacao dos dados recebidos. Cada funcao devolve o valor limpo ou lanca AppError 400.
const AppError = require('./AppError');

function texto(valor, campo, { max = 200, obrigatorio = true } = {}) {
  if (valor === undefined || valor === null || (typeof valor === 'string' && !valor.trim())) {
    if (obrigatorio) throw new AppError(`Informe ${campo}`);
    return null;
  }
  if (typeof valor !== 'string') throw new AppError(`Valor inválido para ${campo}`);
  const limpo = valor.trim();
  if (limpo.length > max) throw new AppError(`Use no máximo ${max} caracteres em ${campo}`);
  return limpo;
}

function email(valor) {
  const limpo = texto(valor, 'o e-mail').toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpo)) throw new AppError('E-mail inválido');
  return limpo;
}

function senha(valor) {
  if (typeof valor !== 'string' || valor.length < 8) throw new AppError('A senha deve ter pelo menos 8 caracteres');
  if (valor.length > 200) throw new AppError('A senha deve ter no máximo 200 caracteres');
  return valor;
}

function inteiro(valor, campo, { min = 0, max = 100_000_000 } = {}) {
  if (!Number.isInteger(valor) || valor < min || valor > max) throw new AppError(`Valor inválido para ${campo}`);
  return valor;
}

function booleano(valor, campo) {
  if (typeof valor !== 'boolean') throw new AppError(`Valor inválido para ${campo}`);
  return valor;
}

function opcao(valor, campo, opcoes) {
  if (!opcoes.includes(valor)) throw new AppError(`Valor inválido para ${campo}`);
  return valor;
}

function data(valor, campo) {
  const valida =
    typeof valor === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(valor) &&
    !Number.isNaN(Date.parse(`${valor}T00:00:00Z`)) &&
    new Date(`${valor}T00:00:00Z`).toISOString().startsWith(valor);
  if (!valida) throw new AppError(`Data inválida em ${campo}`);
  return valor;
}

// id vindo da URL (texto) ou do corpo (numero)
function id(valor) {
  const numero = Number(valor);
  if (!Number.isSafeInteger(numero) || numero < 1 || numero > 2_147_483_647) throw new AppError('Registro não encontrado', 404);
  return numero;
}

const pagina = (valor) => Math.min(Math.max(Number.parseInt(valor, 10) || 1, 1), 100_000);

module.exports = { texto, email, senha, inteiro, booleano, opcao, data, id, pagina };
