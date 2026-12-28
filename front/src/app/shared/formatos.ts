// Formatacao e leitura de valores usados em varias telas
import { HttpErrorResponse } from '@angular/common/http';
import { NovaPessoa } from '../core/models/modelos';

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const diaBrasilia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });

export const reais = (centavos: number): string => moeda.format(centavos / 100);
export const dataBr = (data: string | null): string => (data ? data.split('-').reverse().join('/') : 'Sem prazo');
export const hoje = (): string => diaBrasilia.format(new Date());
export const duracao = (dias: number | null): string => (dias === null ? 'Sem prazo definido' : dias === 1 ? '1 dia' : `${dias} dias`);

export function somarDias(data: string, dias: number): string {
  const [ano, mes, dia] = data.split('-').map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia + dias)).toISOString().slice(0, 10);
}

// "1.234,56" ou "1234.56" -> 123456. Devolve null se nao for um valor valido.
export function lerReais(texto: string): number | null {
  const limpo = texto.replace(/R\$|\s/g, '');
  const normal = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo;
  return /^\d+(\.\d{1,2})?$/.test(normal) ? Math.round(Number(normal) * 100) : null;
}

// Uma pessoa por linha: "nome; e-mail; instituicao" (tambem aceita colar do Excel)
export function lerPessoas(texto: string): NovaPessoa[] {
  return texto
    .split(/\r?\n/)
    .filter((linha) => linha.trim())
    .map((linha) => {
      const [nome = '', email = '', instituicao = ''] = linha.split(/[;\t]/).map((parte) => parte.trim());
      return { nome, email, instituicao };
    });
}

export const linkConvite = (token: string): string => `${location.origin}/convite/${token}`;

export function mensagemErro(erro: unknown): string {
  if (erro instanceof HttpErrorResponse) {
    if (typeof erro.error?.erro === 'string') return erro.error.erro;
    return 'Não foi possível falar com o servidor. Confira a conexão e tente de novo.';
  }
  return 'Algo deu errado. Tente de novo.';
}
