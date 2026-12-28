// Datas de acesso sao dias inteiros ("AAAA-MM-DD") no horario de Brasilia
const formato = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });

const hoje = () => formato.format(new Date());

function somarDias(data, dias) {
  const [ano, mes, dia] = data.split('-').map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia + dias)).toISOString().slice(0, 10);
}

const paraBr = (data) => data.split('-').reverse().join('/');

// Data e hora em ISO, venha como vier do banco: o SQLite devolve texto UTC sem fuso (created_at)
// ou milissegundos (colunas gravadas com new Date()); o Postgres devolve Date.
function paraIso(valor) {
  if (valor === null || valor === undefined) return null;
  if (typeof valor === 'string' && !/[zZ]|[+-]\d\d:?\d\d$/.test(valor)) return new Date(`${valor.replace(' ', 'T')}Z`).toISOString();
  return new Date(valor).toISOString();
}

module.exports = { hoje, somarDias, paraBr, paraIso };
