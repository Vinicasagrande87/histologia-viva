// Amostra publica mostrada na pagina inicial. Imagens de licenca aberta, em public/inicio.
// Contornos em pixels do recorte, copiados de back/acervo-aberto/rim/conteudo.js (AGUARDAM REVISAO do Dr. Bruno).
export interface Estrutura {
  nome: string;
  texto: string;
  pontos: string;
}

// Recorte de 994 x 994
export const CORPUSCULO: Estrutura[] = [
  { nome: 'Glomérulo', texto: 'Novelo de capilares por onde o plasma é filtrado.', pontos: '530,178 620,200 658,215 658,270 735,292 768,370 750,440 762,490 728,530 725,582 680,605 610,645 548,690 470,718 400,728 335,698 278,682 265,625 278,565 310,545 285,510 282,455 305,390 318,330 352,265 410,212' },
  { nome: 'Espaço urinário', texto: 'Recebe o filtrado, que segue para o túbulo proximal.', pontos: '470,782 400,798 320,776 272,748 242,690 218,610 222,540 242,470 256,390 270,310 300,240 350,180 420,132 520,116 600,124 680,160 742,210 785,275 802,360 795,450 770,540 730,600 725,582 728,530 762,490 750,440 768,370 735,292 658,270 658,215 620,200 530,178 410,212 352,265 318,330 305,390 282,455 285,510 310,545 278,565 265,625 278,682 335,698 400,728 470,718' },
  { nome: 'Túbulo proximal', texto: 'O segmento que mais reabsorve o filtrado.', pontos: '30,335 80,306 142,325 210,335 244,400 235,480 190,540 110,566 45,530 20,450 11,390' },
  { nome: 'Túbulo distal', texto: 'Células menores e mais claras que as do proximal.', pontos: '150,680 205,652 252,705 264,800 225,854 170,840 140,770' },
];

// Recorte de 860 x 540
export const QUESTAO = {
  enunciado: 'Selecione a luz do ducto coletor.',
  certa: 'Luz do ducto coletor',
  explicacao: 'É o espaço claro no centro do ducto, por onde passa a urina em formação.',
  opcoes: [
    { nome: 'Ducto coletor inteiro', pontos: '440,95 500,72 570,105 625,165 638,230 565,258 490,232 438,180' },
    { nome: 'Luz do ducto coletor', pontos: '146,405 145,413 142,421 138,428 133,435 126,440 118,444 109,446 100,447 91,446 82,444 74,440 67,435 62,428 58,421 55,413 54,405 55,397 58,389 62,382 67,375 74,370 82,366 91,364 100,363 109,364 118,366 126,370 133,375 138,382 142,389 145,397' },
    { nome: 'Interstício', pontos: '655,260 800,245 830,285 790,310 690,315' },
  ],
};

// Textos curtos que AGUARDAM REVISAO do Dr. Bruno
export const MISTERIOS = [
  { aumento: '1.000x', imagem: 'inicio/mev-1000.jpg', pergunta: 'Parece um novelo. O que é?', nome: 'Um glomérulo', resposta: 'É o filtro do rim: um emaranhado de capilares, visto aqui por fora.' },
  { aumento: '5.000x', imagem: 'inicio/mev-5000.jpg', pergunta: 'Que dedos são esses, abraçando o vaso?', nome: 'Pedicelos', resposta: 'São prolongamentos dos podócitos. O filtrado passa pelas fendas entre eles.' },
  { aumento: '10.000x', imagem: 'inicio/mev-10000.jpg', pergunta: 'O que passava por este túnel?', nome: 'Sangue', resposta: 'É um capilar do glomérulo que se rompeu e deixou o interior à mostra.' },
  { aumento: '100.000x', imagem: 'inicio/mev-100000.jpg', pergunta: 'Por que uma parede teria tantos furos?', nome: 'Para filtrar', resposta: 'São as fenestras do endotélio. Deixam passar água e solutos e retêm as células do sangue.' },
];

// Acompanha o campo "publicado" dos orgaos no banco: ao publicar um modulo, atualize aqui
export const DISPONIVEIS = ['Rim'];
export const EM_PREPARACAO = [
  'Fígado', 'Estômago', 'Intestino delgado', 'Intestino grosso', 'Pâncreas', 'Vesícula e vias biliares', 'Esôfago', 'Glândulas salivares',
  'Cavidade oral e língua', 'Tecidos dentários', 'Vias aéreas e pulmão', 'Coração e vasos', 'Sangue, medula óssea e órgãos linfoides',
  'Sistema nervoso', 'Tecidos básicos',
];

const commons = (arquivo: string) => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(arquivo);
export const CREDITOS = [
  { titulo: 'Corpúsculo renal', autor: 'Ed Uthman', url: commons('Renal_corpuscle.jpg'), licenca: 'CC BY-SA 2.0', licencaUrl: 'https://creativecommons.org/licenses/by-sa/2.0/' },
  { titulo: 'Glomérulo de camundongo, 1.000x', autor: 'SecretDisc', url: commons('Glomerulum_of_mouse_kidney_in_Scanning_Electron_Microscope,_magnification_1,000x.GIF'), licenca: 'CC BY-SA 3.0', licencaUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  { titulo: 'Podócitos de camundongo, 5.000x', autor: 'SecretDisc', url: commons('Glomerulum_of_mouse_kidney_in_Scanning_Electron_Microscope,_magnification_5,000x.GIF'), licenca: 'CC BY-SA 3.0', licencaUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  { titulo: 'Capilar de camundongo, 10.000x', autor: 'SecretDisc', url: commons('Glomerulum_of_mouse_kidney_with_broken_capillary_in_Scanning_Electron_Microscope,_magnification_10,000x.GIF'), licenca: 'CC BY-SA 3.0', licencaUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  { titulo: 'Endotélio fenestrado, 100.000x', autor: 'SecretDisc', url: commons('Inner_view_of_fenestrae_in_capillary_of_glomerulus_in_Scanning_Electron_Microscope,_magnification_100,000x.GIF'), licenca: 'CC BY-SA 3.0', licencaUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  { titulo: 'Medula renal', autor: 'Pathologist without beard', url: commons('Renal_medulla.jpg'), licenca: 'CC BY 4.0', licencaUrl: 'https://creativecommons.org/licenses/by/4.0/' },
];
