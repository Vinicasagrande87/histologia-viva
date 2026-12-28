// Gera imagens de exemplo com formas geometricas. NAO representam tecido: servem so para testar o
// visualizador enquanto o material do Dr. Bruno nao chega. O contorno sai da mesma conta do desenho.
const fs = require('fs');
const path = require('path');
const { PASTA_CONTEUDO } = require('../src/utils/conteudo');

const LARGURA = 1600;
const ALTURA = 1000;

const poligono = (lados, inicio = -90) => Array.from({ length: lados }, (_, i) => {
  const a = ((inicio + (360 * i) / lados) * Math.PI) / 180;
  return [Math.cos(a), Math.sin(a)];
});
const estrela = Array.from({ length: 10 }, (_, i) => {
  const a = ((-90 + 36 * i) * Math.PI) / 180;
  const r = i % 2 ? 0.45 : 1;
  return [r * Math.cos(a), r * Math.sin(a)];
});

const FORMAS = {
  'Círculo': poligono(40),
  'Triângulo': poligono(3),
  'Quadrado': poligono(4, -45),
  'Hexágono': poligono(6),
  'Estrela': estrela,
};

// Pontos em pixels
const posicionar = ({ forma, x, y, raio }) => FORMAS[forma].map(([px, py]) => [x + px * raio, y + py * raio]);

const relativos = (figura) =>
  posicionar(figura).map(([x, y]) => [Number((x / LARGURA).toFixed(4)), Number((y / ALTURA).toFixed(4))]);

function desenhar(arquivo, { titulo, figuras, cinza = false, tracejado = false }) {
  const [fundo, preenche, traco] = cinza ? ['#d9d9dc', '#8d8d95', '#4c4c55'] : ['#f6dfe8', '#d98bab', '#6d4a9c'];
  const formas = figuras
    .map((f) => `<polygon points="${posicionar(f).map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="${preenche}" stroke="${traco}" stroke-width="6"${tracejado ? ' stroke-dasharray="22 12"' : ''}/>`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${LARGURA}" height="${ALTURA}" viewBox="0 0 ${LARGURA} ${ALTURA}"><rect width="100%" height="100%" fill="${fundo}"/>${formas}<text x="800" y="960" text-anchor="middle" font-family="sans-serif" font-size="34" fill="${traco}">IMAGEM DE EXEMPLO, NÃO É TECIDO: ${titulo}</text></svg>`;
  const destino = path.join(PASTA_CONTEUDO, arquivo);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  if (!fs.existsSync(destino) || fs.readFileSync(destino, 'utf8') !== svg) fs.writeFileSync(destino, svg);
}

module.exports = { LARGURA, ALTURA, desenhar, relativos };
