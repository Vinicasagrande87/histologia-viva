import { ENQUADRADA, ZOOM_MAXIMO, aproximar, centralizar, limitar, mover, tamanhoNaTela } from './vista';

const caixa = { w: 800, h: 600 };
const imagem = { w: 1600, h: 1000 };

// Ponto da imagem (0 a 1) que esta no pixel x da caixa
const sob = (v: { zoom: number; cx: number; cy: number }, x: number) => v.cx + (x - caixa.w / 2) / tamanhoNaTela(v, caixa, imagem).w;

describe('vista do visualizador', () => {
  it('enquadra a imagem inteira', () => {
    expect(tamanhoNaTela(ENQUADRADA, caixa, imagem)).toEqual({ w: 800, h: 500 });
  });

  it('mantém parado o ponto sob o cursor ao aproximar', () => {
    const v = aproximar({ zoom: 3, cx: 0.5, cy: 0.5 }, 1.5, 600, 300, caixa, imagem);
    expect(v.zoom).toBeCloseTo(4.5);
    expect(sob(v, 600)).toBeCloseTo(sob({ zoom: 3, cx: 0.5, cy: 0.5 }, 600));
  });

  it('respeita os limites de zoom e não deixa a imagem fugir', () => {
    expect(aproximar(ENQUADRADA, 0.1, 0, 0, caixa, imagem)).toEqual(ENQUADRADA);
    expect(aproximar(ENQUADRADA, 999, 400, 300, caixa, imagem).zoom).toBe(ZOOM_MAXIMO);
    expect(mover(ENQUADRADA, 500, 500, caixa, imagem)).toEqual(ENQUADRADA);
    const canto = mover({ zoom: 2, cx: 0.5, cy: 0.5 }, 9999, 9999, caixa, imagem);
    expect(sob(canto, 0)).toBeCloseTo(0);
  });

  it('centraliza um contorno e continua válida se a janela mudar', () => {
    const v = centralizar({ zoom: 4, cx: 0.5, cy: 0.5 }, [[0.6, 0.6], [0.8, 0.6], [0.8, 0.7]], caixa, imagem);
    expect(v.cx).toBeCloseTo(0.7);
    expect(v.cy).toBeCloseTo(0.65);
    expect(limitar(v, { w: 300, h: 300 }, imagem).cx).toBeCloseTo(0.7);
  });
});
