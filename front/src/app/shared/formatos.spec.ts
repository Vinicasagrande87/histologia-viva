import { dataBr, lerPessoas, lerReais, somarDias } from './formatos';

describe('formatos', () => {
  it('lê valores em reais', () => {
    expect(lerReais('39,90')).toBe(3990);
    expect(lerReais('R$ 1.234,56')).toBe(123456);
    expect(lerReais('19.99')).toBe(1999);
    expect(lerReais('0')).toBe(0);
    for (const ruim of ['', 'abc', '-5', '1,234']) expect(lerReais(ruim)).toBeNull();
  });

  it('lê a lista de pessoas, ignorando linhas vazias', () => {
    expect(lerPessoas('Ana; ana@x.com; Escola\r\n\nBeto\tbeto@x.com')).toEqual([
      { nome: 'Ana', email: 'ana@x.com', instituicao: 'Escola' },
      { nome: 'Beto', email: 'beto@x.com', instituicao: '' },
    ]);
  });

  it('trata datas sem mudar de dia por causa do fuso', () => {
    expect(somarDias('2026-12-28', 5)).toBe('2027-01-02');
    expect(dataBr('2027-01-02')).toBe('02/01/2027');
    expect(dataBr(null)).toBe('Sem prazo');
  });
});
