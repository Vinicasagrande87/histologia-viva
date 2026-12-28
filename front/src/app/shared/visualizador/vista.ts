// Contas do visualizador. A vista guarda o ponto da imagem que esta no centro (de 0 a 1) e o zoom
// (1 = imagem inteira enquadrada), entao continua valendo quando a janela muda de tamanho.
import { Ponto } from '../../core/models/modelos';

export interface Tamanho {
  w: number;
  h: number;
}

export interface Vista {
  zoom: number;
  cx: number;
  cy: number;
}

export const ZOOM_MAXIMO = 12;
export const ENQUADRADA: Vista = { zoom: 1, cx: 0.5, cy: 0.5 };

const entre = (valor: number, min: number, max: number) => Math.min(Math.max(valor, min), max);

// Tamanho da imagem na tela
export function tamanhoNaTela(vista: Vista, caixa: Tamanho, imagem: Tamanho): Tamanho {
  const escala = Math.min(caixa.w / imagem.w, caixa.h / imagem.h) * vista.zoom;
  return { w: imagem.w * escala, h: imagem.h * escala };
}

// Impede zoom exagerado e que a imagem saia da area visivel
export function limitar(vista: Vista, caixa: Tamanho, imagem: Tamanho): Vista {
  const zoom = entre(vista.zoom, 1, ZOOM_MAXIMO);
  const tela = tamanhoNaTela({ ...vista, zoom }, caixa, imagem);
  const eixo = (centro: number, visivel: number, total: number) => {
    if (!(total > visivel)) return 0.5; // cabe inteira: centraliza
    const margem = visivel / 2 / total;
    return entre(centro, margem, 1 - margem);
  };
  return { zoom, cx: eixo(vista.cx, caixa.w, tela.w), cy: eixo(vista.cy, caixa.h, tela.h) };
}

export function mover(vista: Vista, dx: number, dy: number, caixa: Tamanho, imagem: Tamanho): Vista {
  const tela = tamanhoNaTela(vista, caixa, imagem);
  return limitar({ ...vista, cx: vista.cx - dx / tela.w, cy: vista.cy - dy / tela.h }, caixa, imagem);
}

// Aproxima mantendo parado o ponto que esta sob o cursor (x, y em pixels dentro da caixa)
export function aproximar(vista: Vista, fator: number, x: number, y: number, caixa: Tamanho, imagem: Tamanho): Vista {
  const zoom = entre(vista.zoom * fator, 1, ZOOM_MAXIMO);
  const antes = tamanhoNaTela(vista, caixa, imagem);
  const depois = tamanhoNaTela({ ...vista, zoom }, caixa, imagem);
  const [dx, dy] = [x - caixa.w / 2, y - caixa.h / 2];
  return limitar({ zoom, cx: vista.cx + dx / antes.w - dx / depois.w, cy: vista.cy + dy / antes.h - dy / depois.h }, caixa, imagem);
}

// Leva o contorno para o centro, sem mudar o zoom
export function centralizar(vista: Vista, pontos: Ponto[], caixa: Tamanho, imagem: Tamanho): Vista {
  const meio = (eixo: 0 | 1) => {
    const valores = pontos.map((p) => p[eixo]);
    return (Math.min(...valores) + Math.max(...valores)) / 2;
  };
  return limitar({ ...vista, cx: meio(0), cy: meio(1) }, caixa, imagem);
}
