// Pratica: identificar a estrutura na imagem. Quem corrige e o servidor; nada fica gravado.
import { Component, computed, inject, signal } from '@angular/core';
import { Correcao, Questao } from '../../core/models/modelos';
import { AtlasService, urlImagem } from '../../core/services/atlas.service';
import { AvisoComponent } from '../../shared/aviso.component';
import { mensagemErro } from '../../shared/formatos';
import { VisualizadorComponent } from '../../shared/visualizador/visualizador.component';
import { ModuloEstado } from '../modulo.estado';

@Component({ selector: 'app-pratica', imports: [AvisoComponent, VisualizadorComponent], templateUrl: './pratica.page.html', styles: ':host { display: grid; gap: 1rem; grid-template-columns: minmax(0, 1fr); } .resposta { min-height: 4rem; }' })
export class PraticaPage {
  private atlas = inject(AtlasService);

  urlImagem = urlImagem;
  questoes = signal<Questao[]>([]);
  indice = signal(0);
  acertos = signal(0);
  escolha = signal<number | null>(null);
  correcao = signal<Correcao | null>(null);
  enviando = signal(false);
  erro = signal<string | null>(null);

  atual = computed<Questao | undefined>(() => this.questoes()[this.indice()]);
  terminou = computed(() => this.questoes().length > 0 && !this.atual());
  marcas = computed<Record<number, 'certa' | 'errada'>>(() => {
    const c = this.correcao();
    if (!c) return {};
    return { ...(this.escolha() !== null && !c.certa ? { [this.escolha()!]: 'errada' as const } : {}), [c.regiao_certa_id]: 'certa' };
  });

  constructor() {
    // A casca so mostra esta pagina depois de carregar o modulo
    const slug = inject(ModuloEstado).modulo()!.orgao.slug;
    this.atlas.questoes(slug).subscribe({ next: (q) => this.questoes.set(q), error: (e) => this.erro.set(mensagemErro(e)) });
  }

  confirmar(): void {
    const questao = this.atual();
    const escolha = this.escolha();
    if (!questao || escolha === null || this.enviando()) return;
    this.erro.set(null);
    this.enviando.set(true);
    this.atlas.responder(questao.id, escolha).subscribe({
      next: (c) => {
        this.correcao.set(c);
        if (c.certa) this.acertos.update((n) => n + 1);
        this.enviando.set(false);
      },
      error: (e) => {
        this.erro.set(mensagemErro(e));
        this.enviando.set(false);
      },
    });
  }

  irPara(indice: number): void {
    this.escolha.set(null);
    this.correcao.set(null);
    this.indice.set(indice);
  }

  recomecar(): void {
    this.acertos.set(0);
    this.irPara(0);
  }
}
