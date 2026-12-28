// Desenho do nefron, usado no modulo do rim e na pagina inicial
import { TrechoNefron } from '../../core/models/modelos';

// Cada trecho comeca onde o anterior termina
export const TRECHOS: { chave: TrechoNefron; d: string; espessura: number }[] = [
  { chave: 'corpusculo', d: 'M 118 92 C 158 92 158 148 118 148 C 90 148 96 120 130 120 L 172 120', espessura: 10 },
  { chave: 'proximal', d: 'M 172 120 C 200 50 240 50 245 110 S 300 175 310 110 S 370 60 370 140 L 370 200', espessura: 22 },
  { chave: 'descendente', d: 'M 370 200 L 370 480 C 370 515 390 530 410 530', espessura: 9 },
  { chave: 'ascendente', d: 'M 410 530 C 430 530 450 515 450 480 L 450 200', espessura: 22 },
  { chave: 'distal', d: 'M 450 200 C 450 110 490 60 505 110 S 545 175 575 115 S 630 80 660 130', espessura: 18 },
  { chave: 'coletor', d: 'M 660 130 C 675 145 680 160 680 190 L 680 570', espessura: 26 },
];
