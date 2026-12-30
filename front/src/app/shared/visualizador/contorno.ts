// Contas para corrigir um contorno. Os pontos vao de 0 a 1 e nunca saem da imagem.
import { Ponto } from '../../core/models/modelos';

export const MINIMO_PONTOS = 3;
export const MAXIMO_PONTOS = 200;

const entre = (n: number, min = 0, max = 1) => Math.min(Math.max(n, min), max);

export const moverPonto = (pontos: Ponto[], indice: number, [x, y]: Ponto): Ponto[] => pontos.map((p, i) => (i === indice ? [entre(x), entre(y)] : p));

// Cria um ponto depois do indice
export const inserirPonto = (pontos: Ponto[], indice: number, novo: Ponto): Ponto[] =>
  pontos.length >= MAXIMO_PONTOS ? pontos : [...pontos.slice(0, indice + 1), novo, ...pontos.slice(indice + 1)];

export const removerPonto = (pontos: Ponto[], indice: number): Ponto[] => (pontos.length <= MINIMO_PONTOS ? pontos : pontos.filter((_, i) => i !== indice));

// Move tudo sem deformar: para quando encosta na borda
export function deslocar(pontos: Ponto[], dx: number, dy: number): Ponto[] {
  const limite = (eixo: 0 | 1, d: number) => {
    const valores = pontos.map((p) => p[eixo]);
    return entre(d, -Math.min(...valores), 1 - Math.max(...valores));
  };
  const [x, y] = [limite(0, dx), limite(1, dy)];
  return pontos.map((p) => [entre(p[0] + x), entre(p[1] + y)]);
}

// Contorno inicial de uma estrutura nova: um circulo de 8 pontos no centro do que esta na tela
export function contornoNovo([cx, cy]: Ponto, zoom: number, proporcao: number): Ponto[] {
  const raio = 0.12 / zoom;
  return Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI * i) / 4;
    return [entre(cx + raio * Math.cos(a)), entre(cy + raio * proporcao * Math.sin(a))];
  });
}
