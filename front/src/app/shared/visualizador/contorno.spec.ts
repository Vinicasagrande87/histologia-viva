import { Ponto } from '../../core/models/modelos';
import { contornoNovo, deslocar, inserirPonto, moverPonto, removerPonto } from './contorno';

const TRIANGULO: Ponto[] = [[0.2, 0.2], [0.4, 0.2], [0.3, 0.5]];

describe('correção de contorno', () => {
  it('move um ponto sem sair da imagem e sem mexer nos outros', () => {
    expect(moverPonto(TRIANGULO, 1, [1.4, -0.2])).toEqual([[0.2, 0.2], [1, 0], [0.3, 0.5]]);
  });
  it('cria ponto na ordem certa e respeita o mínimo de três', () => {
    const quatro = inserirPonto(TRIANGULO, 0, [0.3, 0.1]);
    expect(quatro[1]).toEqual([0.3, 0.1]);
    expect(removerPonto(quatro, 1)).toEqual(TRIANGULO);
    expect(removerPonto(TRIANGULO, 0)).toEqual(TRIANGULO);
  });
  it('ao mover tudo, para na borda sem deformar', () => {
    const p = deslocar(TRIANGULO, -0.9, 0.1);
    expect(p[0][0]).toBeCloseTo(0);
    expect(p[1][0] - p[0][0]).toBeCloseTo(0.2);
    expect(p[2][1]).toBeCloseTo(0.6);
  });
  it('contorno novo diminui com o zoom e fica dentro da imagem', () => {
    const largura = (z: number) => { const xs = contornoNovo([0.5, 0.5], z, 1).map((p) => p[0]); return Math.max(...xs) - Math.min(...xs); };
    expect(largura(4)).toBeCloseTo(largura(1) / 4);
    expect(contornoNovo([0, 1], 1, 1).flat().every((n) => n >= 0 && n <= 1)).toBe(true);
  });
});
