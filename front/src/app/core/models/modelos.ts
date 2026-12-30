// Tipos do que a API devolve
export type Papel = 'participante' | 'editor' | 'administrador';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  instituicao: string | null;
  papel: Papel;
  ativo: boolean;
  tem_senha: boolean;
  criado_em: string;
}

export interface Plano {
  id: number;
  nome: string;
  descricao: string | null;
  preco_centavos: number;
  duracao_dias: number | null;
  ativo: boolean;
}

export interface Acesso {
  id: number;
  plano_id: number;
  plano: string;
  inicio: string;
  fim: string | null;
  situacao: 'vigente' | 'vencido' | 'futuro' | 'revogado';
}

export interface Autorizacao {
  id: number;
  plano_id: number;
  plano: string;
  descricao: string | null;
  preco_centavos: number;
  duracao_dias: number | null;
  ativo: boolean;
}

export interface Pedido {
  id: number;
  usuario_id: number;
  participante: string;
  plano: string;
  valor_centavos: number;
  situacao: 'pendente' | 'pago' | 'cancelado';
  criado_em: string;
}

// Usado na conta do participante e na ficha vista pelo administrador
export interface Ficha {
  usuario: Usuario;
  acessos: Acesso[];
  autorizacoes: Autorizacao[];
  pedidos: Pedido[];
}

export interface Pagina<T> {
  itens: T[];
  total: number;
  paginas: number;
}

export type ParticipanteLista = Usuario & { acesso_vigente: boolean };

export interface NovaPessoa {
  nome: string;
  email: string;
  instituicao: string;
}

export interface Precadastro {
  usuario: Usuario;
  convite: string;
}

export type ResultadoLote = Precadastro | { email: string; erro: string };

export interface RegistroHistorico {
  id: number;
  acao: string;
  descricao: string;
  autor: string | null;
  pessoa: string | null;
  criado_em: string;
}

export interface Resumo {
  participantes: number;
  com_acesso: number;
  vencendo: number;
  planos_ativos: number;
  pedidos_pendentes: number;
}

// ------------------------------------------------------------------ atlas
export type Ponto = [number, number]; // de 0 a 1, relativo a imagem

export interface Contorno {
  id: number;
  pontos: Ponto[];
  nome?: string; // ausente na pratica, para nao entregar a resposta
}

export interface Regiao extends Contorno {
  nome: string;
  descricao: string | null;
}

export interface Fonte {
  titulo: string;
  autor: string;
  licenca: string;
  licenca_url: string | null;
  doi: string | null;
  url: string | null;
}

export interface Lamina {
  id: number;
  grupo: 'lamina' | 'ultraestrutura';
  titulo: string;
  descricao: string | null;
  coloracao: string | null;
  resolucao: string | null;
  largura: number;
  altura: number;
  modificacoes: string | null; // o que mudou em relacao ao arquivo da fonte
  fonte: Fonte;
  regioes: Regiao[];
  alterada?: Lamina | null;
}

export type TrechoNefron = 'corpusculo' | 'proximal' | 'descendente' | 'ascendente' | 'distal' | 'coletor';

export interface EtapaNefron {
  chave: TrechoNefron;
  nome: string;
  texto: string;
}

export interface OrgaoResumo {
  slug: string;
  nome: string;
  publicado: boolean;
}

export interface Modulo {
  orgao: { slug: string; nome: string };
  laminas: Lamina[];
  etapas_nefron: EtapaNefron[];
  total_questoes: number;
  em_revisao: boolean;
}

export interface Questao {
  id: number;
  enunciado: string;
  lamina: { id: number; largura: number; altura: number };
  regioes: Contorno[];
}

export interface Correcao {
  certa: boolean;
  regiao_certa_id: number;
  nome: string;
  explicacao: string | null;
}

// --------------------------------------------------- revisao do conteudo
export interface ResumoRevisao extends OrgaoResumo {
  total: number;
  revisados: number;
}

export type LaminaRevisao = Lamina & { alterada_de: number | null; revisado: boolean };
export type EtapaRevisao = EtapaNefron & { id: number; revisado: boolean };

export interface QuestaoRevisao {
  id: number;
  enunciado: string;
  explicacao: string | null;
  regiao_id: number; // resposta certa
  lamina_id: number;
  revisado: boolean;
}

export interface ModuloRevisao {
  orgao: OrgaoResumo;
  laminas: LaminaRevisao[];
  questoes: QuestaoRevisao[];
  etapas: EtapaRevisao[];
}
