// Conteudo PROVISORIO do rim, montado a partir de acervos abertos. AGUARDA REVISAO do Dr. Bruno S. Adami.
// Os contornos foram marcados a olho e os textos foram escritos para este projeto.
// Cada contorno usa pixels da imagem de referencia ("base"); o seed converte para valores de 0 a 1.

const elipse = (cx, cy, rx, ry = rx, n = 32) =>
  Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((2 * Math.PI * i) / n), cy + ry * Math.sin((2 * Math.PI * i) / n)]);
// Faixa entre dois contornos: da a volta por fora e volta por dentro no sentido contrario, para o meio ficar vazado
const anel = (fora, dentro) => [...fora, fora[0], dentro[0], ...dentro.slice(1).reverse(), dentro[0]];

const BY_SA = (v) => ({ licenca: `CC BY-SA ${v}`, licenca_url: `https://creativecommons.org/licenses/by-sa/${v}/` });
const BY4 = { licenca: 'CC BY 4.0', licenca_url: 'https://creativecommons.org/licenses/by/4.0/' };
const DOMINIO = { licenca: 'Domínio público', licenca_url: null };
const commons = (arquivo) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(arquivo.replaceAll(' ', '_'))}`;
const fonteCommons = (arquivo, autor, licenca, original, modificacoes = null) => ({ titulo: arquivo.replace(/\.\w+$/, ''), autor, ...licenca, url: commons(arquivo), doi: null, original, modificacoes });

const REDUZIDA = 'Imagem reduzida.';
const CONVERTIDA = 'Convertida de GIF para JPEG.';
const MEV = 'Microscopia eletrônica de varredura';
const MET = 'Microscopia eletrônica de transmissão';
const NAO_INFORMADA = 'Não informada pela fonte';
const cunanan = (arquivo, original, modificacoes) => ({ ...fonteCommons(arquivo, 'Cunanan J, Zhang D, Peired AJ, Barua M (2025)', BY4, original, modificacoes), doi: '10.3389/fcell.2025.1564847' });

const TXT = {
  corpusculo: 'Unidade de filtração do néfron, formada pelo glomérulo e pela cápsula de Bowman. Só existe no córtex.',
  glomerulo: 'Novelo de capilares fenestrados, sustentado pelo mesângio e recoberto por podócitos. É por onde o plasma é filtrado.',
  espaco: 'Espaço entre os dois folhetos da cápsula de Bowman. Recebe o filtrado, que segue para o túbulo proximal.',
  proximal: 'Epitélio cúbico simples com borda em escova e citoplasma muito corado. É o segmento que mais reabsorve o filtrado.',
  distal: 'Epitélio cúbico simples, com células menores e mais claras que as do proximal, sem borda em escova evidente. A luz parece mais ampla e regular.',
  pedicelos: 'Prolongamentos finos dos podócitos que se encaixam como dedos cruzados ao redor do capilar. Entre eles ficam as fendas de filtração.',
  mbg: 'Camada contínua entre o endotélio e os pedicelos. Participa da barreira de filtração, retendo sobretudo proteínas grandes.',
};

const PAS_FORA = [[640, 116], [720, 124], [800, 160], [862, 210], [905, 275], [922, 360], [915, 450], [890, 540], [850, 600], [790, 630], [740, 690], [672, 748], [590, 782], [520, 798], [440, 776], [392, 748], [362, 690], [338, 610], [342, 540], [362, 470], [376, 390], [390, 310], [420, 240], [470, 180], [540, 132]];
const PAS_TUFO = [[650, 178], [740, 200], [778, 215], [778, 270], [855, 292], [888, 370], [870, 440], [882, 490], [848, 530], [845, 582], [800, 605], [730, 645], [668, 690], [590, 718], [520, 728], [455, 698], [398, 682], [385, 625], [398, 565], [430, 545], [405, 510], [402, 455], [425, 390], [438, 330], [472, 265], [530, 212]];
// Aberto embaixo, a direita: ali o glomerulo parece se ligar a parede e o limite nao e claro
const PAS_ESPACO = [...PAS_FORA.slice(12), ...PAS_FORA.slice(0, 9), ...PAS_TUFO.slice(0, 10).reverse(), ...PAS_TUFO.slice(13).reverse()];
const N_FORA = [[790, 960], [850, 912], [940, 896], [1015, 915], [1050, 980], [1066, 1060], [1052, 1130], [1000, 1180], [920, 1202], [860, 1182], [812, 1120], [782, 1050]];
const N_TUFO = [[832, 958], [900, 922], [990, 926], [1024, 1000], [1034, 1080], [1010, 1130], [940, 1160], [880, 1160], [825, 1100], [804, 1020]];

const LAMINAS = [
  {
    chave: 'cortex', arquivo: 'cortex.jpg', base: [1280, 960], titulo: 'Córtex renal, visão geral', coloracao: NAO_INFORMADA,
    descricao: 'Rim humano em pequeno aumento. Os corpúsculos renais aparecem entre os túbulos contorcidos, e os raios medulares formam faixas de túbulos retos. A haste escura é o ponteiro do microscópio.',
    fonte: fonteCommons('Kidney-Cortex.JPG', 'Jpogi', DOMINIO, '2816 x 2112', REDUZIDA),
    regioes: [
      ['corpusculo', 'Corpúsculo renal', TXT.corpusculo, elipse(888, 583, 42, 32)],
      ['raio', 'Raio medular', 'Feixe de túbulos retos e ductos coletores que entra no córtex. Por isso aparece listrado, sem corpúsculos.', [[4, 245], [200, 250], [440, 285], [440, 335], [200, 332], [4, 330]]],
      ['labirinto', 'Labirinto cortical', 'Região do córtex com corpúsculos renais e túbulos contorcidos, cortados em várias direções.', [[400, 130], [780, 130], [770, 225], [450, 238]]],
    ],
  },
  {
    chave: 'pas', arquivo: 'corpusculo-pas.jpg', base: [1280, 994], titulo: 'Corpúsculo renal', coloracao: 'PAS (ácido periódico de Schiff)',
    descricao: 'O PAS cora as membranas basais em magenta e destaca o contorno da cápsula de Bowman e dos capilares do glomérulo.',
    fonte: fonteCommons('Renal corpuscle.jpg', 'Ed Uthman', BY_SA('2.0'), '1546 x 1201'),
    regioes: [
      ['espaco', 'Espaço urinário', TXT.espaco, PAS_ESPACO],
      ['glomerulo', 'Glomérulo', TXT.glomerulo, PAS_TUFO],
      ['proximal', 'Túbulo proximal', TXT.proximal, [[150, 335], [200, 306], [262, 325], [330, 335], [364, 400], [355, 480], [310, 540], [230, 566], [165, 530], [140, 450], [131, 390]]],
      ['distal', 'Túbulo distal', TXT.distal, [[270, 680], [325, 652], [372, 705], [384, 800], [345, 854], [290, 840], [260, 770]]],
    ],
  },
  {
    chave: 'urinario', arquivo: 'cortex-polo-urinario.jpg', base: [1280, 1576], titulo: 'Córtex renal e polo urinário', coloracao: NAO_INFORMADA,
    descricao: 'Córtex com vários corpúsculos. O asterisco, colocado pelo autor da imagem, indica o polo urinário.',
    fonte: fonteCommons('Niere (1).jpg', 'P. Stanka', BY_SA('3.0'), '2921 x 3597', REDUZIDA),
    regioes: [
      ['espaco', 'Espaço urinário', TXT.espaco, anel(N_FORA, N_TUFO)],
      ['glomerulo', 'Glomérulo', TXT.glomerulo, N_TUFO],
      ['polo', 'Polo urinário', 'Ponto em que o espaço urinário se abre no túbulo proximal, no lado oposto ao polo vascular.', [[680, 600], [800, 580], [805, 640], [775, 690], [735, 690], [690, 645]]],
      ['proximal', 'Túbulo proximal', TXT.proximal, elipse(137, 542, 58, 60)],
      ['distal', 'Túbulo distal', TXT.distal, elipse(1004, 542, 42, 48)],
      ['vaso', 'Vaso sanguíneo', 'Vaso com hemácias no interior, coradas em amarelo e vermelho.', [[728, 1250], [785, 1240], [815, 1300], [805, 1390], [755, 1405], [722, 1330]]],
    ],
  },
  {
    chave: 'medula', arquivo: 'medula.jpg', base: [1280, 1068], titulo: 'Medula renal, ductos coletores', coloracao: NAO_INFORMADA,
    descricao: 'Corte transversal da medula. Os ductos coletores têm limites celulares nítidos e luz ampla.',
    fonte: fonteCommons('Renal medulla.jpg', 'Pathologist without beard', BY4, '2464 x 2056', REDUZIDA),
    regioes: [
      ['ducto', 'Ducto coletor', 'Recebe o filtrado de vários néfrons e faz o ajuste final da urina. A vasopressina aumenta a passagem de água pela sua parede.', [[440, 315], [500, 292], [570, 325], [625, 385], [638, 450], [565, 478], [490, 452], [438, 400]]],
      ['epitelio', 'Epitélio do ducto coletor', 'Epitélio simples, de cúbico a colunar, com núcleos arredondados e limites celulares visíveis.', anel(elipse(103, 627, 100, 92), elipse(100, 625, 48, 44))],
      ['luz', 'Luz do ducto coletor', 'Interior do ducto, por onde passa a urina em formação.', elipse(100, 625, 46, 42)],
      ['intersticio', 'Interstício', 'Tecido entre os túbulos, com capilares e segmentos finos da alça de Henle.', [[655, 480], [800, 465], [830, 505], [790, 530], [690, 535]]],
    ],
  },
  {
    grupo: 'ultraestrutura', arquivo: 'mev-glomerulo-1000x.jpg', base: [1280, 1024], titulo: 'Glomérulo, 1.000x', coloracao: MEV,
    descricao: 'Glomérulo de camundongo visto por fora: as alças capilares são envolvidas pelos podócitos.',
    fonte: fonteCommons('Glomerulum of mouse kidney in Scanning Electron Microscope, magnification 1,000x.GIF', 'SecretDisc', BY_SA('3.0'), '1280 x 1024', CONVERTIDA),
    regioes: [
      ['alca', 'Alça capilar', 'Capilar do glomérulo recoberto pelos prolongamentos dos podócitos.', [[598, 575], [640, 535], [715, 522], [735, 485], [790, 487], [814, 530], [792, 578], [720, 597], [640, 603]]],
      ['podocito', 'Corpo celular de podócito', 'Parte da célula que contém o núcleo, de onde saem os prolongamentos.', [[662, 408], [705, 393], [750, 395], [748, 450], [722, 485], [690, 455]]],
    ],
  },
  {
    grupo: 'ultraestrutura', arquivo: 'mev-podocitos-5000x.jpg', base: [1280, 1024], titulo: 'Podócitos, 5.000x', coloracao: MEV,
    descricao: 'Superfície de alças capilares de camundongo. Dos prolongamentos maiores saem os pedicelos.',
    fonte: fonteCommons('Glomerulum of mouse kidney in Scanning Electron Microscope, magnification 5,000x.GIF', 'SecretDisc', BY_SA('3.0'), '1280 x 1024', CONVERTIDA),
    regioes: [
      ['pedicelos', 'Pedicelos', TXT.pedicelos, [[100, 500], [230, 465], [335, 520], [372, 660], [385, 850], [250, 880], [95, 830], [105, 640]]],
      ['primario', 'Prolongamento maior do podócito', 'Ramo grosso que sai do corpo celular e dá origem aos pedicelos.', [[1078, 410], [1125, 460], [1152, 560], [1140, 670], [1080, 750], [1050, 745], [1088, 660], [1098, 560], [1088, 480]]],
    ],
  },
  {
    grupo: 'ultraestrutura', arquivo: 'mev-capilar-10000x.jpg', base: [1280, 1024], titulo: 'Capilar glomerular aberto, 10.000x', coloracao: MEV,
    descricao: 'Capilar de camundongo rompido, que mostra a parte de dentro e a de fora da parede.',
    fonte: fonteCommons('Glomerulum of mouse kidney with broken capillary in Scanning Electron Microscope, magnification 10,000x.GIF', 'SecretDisc', BY_SA('3.0'), '1280 x 1024', CONVERTIDA),
    regioes: [
      ['luz', 'Luz do capilar', 'Interior do vaso, revestido por endotélio fenestrado.', [[650, 262], [760, 208], [920, 182], [1080, 200], [1155, 270], [1170, 400], [1080, 540], [980, 640], [905, 690], [780, 650], [735, 560], [690, 480], [645, 380]]],
      ['pedicelos', 'Pedicelos', TXT.pedicelos, [[350, 530], [480, 530], [640, 610], [790, 740], [640, 780], [400, 725]]],
    ],
  },
  {
    grupo: 'ultraestrutura', arquivo: 'mev-fenestras-100000x.jpg', base: [1280, 1024], titulo: 'Endotélio fenestrado, 100.000x', coloracao: MEV,
    descricao: 'Face interna de um capilar glomerular, com os poros do endotélio.',
    fonte: fonteCommons('Inner view of fenestrae in capillary of glomerulus in Scanning Electron Microscope, magnification 100,000x.GIF', 'SecretDisc', BY_SA('3.0'), '1280 x 1024', CONVERTIDA),
    regioes: [['fenestra', 'Fenestra', 'Poro do endotélio. Deixa passar água e solutos e retém as células do sangue.', [[608, 605], [660, 590], [718, 608], [714, 645], [662, 664], [612, 655]]]],
  },
  {
    grupo: 'ultraestrutura', arquivo: 'met-podocito.jpg', base: [845, 694], titulo: 'Podócito e barreira de filtração', coloracao: MET,
    descricao: 'As siglas da figura original são: MP, prolongamento maior; FP, pedicelos; SD, diafragma da fenda; GBM, membrana basal glomerular; FE, endotélio fenestrado.',
    fonte: cunanan('Podocyte morphology.jpg', '1412 x 795', 'Recorte do painel B da figura 1.'),
    regioes: [
      ['nucleo', 'Núcleo do podócito', 'Núcleo da célula que envolve os capilares pelo lado do espaço urinário.', [[215, 150], [240, 75], [300, 45], [480, 80], [640, 110], [682, 160], [660, 245], [590, 330], [335, 330], [250, 265]]],
      ['mbg', 'Membrana basal glomerular', TXT.mbg, [[342, 562], [460, 588], [580, 578], [690, 562], [725, 600], [760, 685], [735, 688], [700, 625], [680, 592], [580, 606], [460, 616], [342, 588]]],
    ],
  },
  {
    grupo: 'ultraestrutura', arquivo: 'met-pedicelos-normal.jpg', base: [492, 391], titulo: 'Pedicelos do podócito', coloracao: MET,
    descricao: 'Glomérulo de camundongo saudável. As setas vermelhas, da figura original, apontam os pedicelos separados sobre a membrana basal.',
    fonte: cunanan('Podocyte foot process effacement and podocyte loss resulting from adriamycin injury.jpg', '1019 x 837', 'Recorte do painel A da figura 3.'),
    regioes: [
      ['pedicelo', 'Pedicelo', TXT.pedicelos, [[172, 262], [182, 248], [200, 250], [210, 262], [207, 278], [180, 280]]],
      ['mbg', 'Membrana basal glomerular', TXT.mbg, [[2, 262], [80, 283], [160, 290], [240, 276], [330, 248], [410, 208], [490, 155], [490, 172], [410, 224], [330, 262], [240, 290], [160, 303], [80, 296], [2, 276]]],
    ],
    alterada: {
      arquivo: 'met-pedicelos-alterada.jpg', base: [492, 391], titulo: 'Pedicelos após lesão por adriamicina', coloracao: MET,
      descricao: 'Camundongo com lesão dos podócitos causada por adriamicina. No lugar dos pedicelos separados, há uma faixa contínua e achatada sobre a membrana basal.',
      fonte: cunanan('Podocyte foot process effacement and podocyte loss resulting from adriamycin injury.jpg', '1019 x 837', 'Recorte do painel B da figura 3.'),
      regioes: [['fusao', 'Apagamento dos pedicelos', 'Os pedicelos perdem o encaixe e viram uma faixa contínua. É um achado associado à perda de proteína na urina.', [[5, 215], [60, 178], [120, 180], [180, 193], [235, 185], [270, 150], [305, 122], [318, 135], [285, 172], [248, 218], [170, 215], [90, 205], [15, 230]]]],
    },
  },
];

// [lamina, regiao certa, enunciado, explicacao]
const QUESTOES = [
  ['cortex', 'corpusculo', 'Selecione o corpúsculo renal.', 'É a estrutura arredondada, com um espaço claro ao redor do novelo de capilares.'],
  ['cortex', 'raio', 'Selecione o raio medular.', 'As faixas listradas são túbulos retos e ductos coletores cortados ao longo do comprimento.'],
  ['pas', 'glomerulo', 'Selecione o glomérulo.', 'É o novelo de capilares no centro do corpúsculo.'],
  ['pas', 'espaco', 'Onde o filtrado se acumula logo depois de passar pela barreira de filtração?', 'No espaço urinário, entre o glomérulo e a parede da cápsula de Bowman.'],
  ['pas', 'proximal', 'Selecione o túbulo proximal.', 'As células são altas, com citoplasma granuloso, e a luz é irregular por causa da borda em escova.'],
  ['urinario', 'polo', 'Selecione o polo urinário.', 'É onde o espaço urinário continua com a luz do túbulo proximal.'],
  ['urinario', 'vaso', 'Selecione o vaso sanguíneo.', 'As hemácias dentro da luz identificam o vaso.'],
  ['medula', 'luz', 'Selecione a luz do ducto coletor.', 'É o espaço claro no centro do ducto, por onde passa a urina em formação.'],
  ['medula', 'intersticio', 'Selecione o interstício da medula.', 'É o tecido entre os ductos coletores.'],
];

const ETAPAS = [
  ['corpusculo', 'Corpúsculo', 'O plasma é filtrado pelos capilares do glomérulo. Água e solutos pequenos passam para o espaço urinário; células e a maior parte das proteínas ficam no sangue.'],
  ['proximal', 'Túbulo proximal', 'Reabsorve a maior parte da água e do sódio filtrados e, em condições normais, quase toda a glicose e os aminoácidos. A borda em escova aumenta a área de contato.'],
  ['descendente', 'Ramo fino descendente', 'Parede fina, de epitélio pavimentoso simples, muito permeável à água. A água sai para o interstício e o filtrado fica mais concentrado.'],
  ['ascendente', 'Ramo espesso ascendente', 'Transporta sais para o interstício, mas quase não deixa passar água. O filtrado fica mais diluído.'],
  ['distal', 'Túbulo distal', 'Continua a reabsorver sódio e cloreto. Perto do corpúsculo, a mácula densa percebe a composição do filtrado e ajuda a regular a filtração.'],
  ['coletor', 'Ducto coletor', 'Faz o ajuste final da urina. Com vasopressina, a parede deixa passar mais água, que volta para o corpo, e a urina fica concentrada. Sem ela, a urina sai diluída.'],
];

module.exports = { LAMINAS, QUESTOES, ETAPAS };
