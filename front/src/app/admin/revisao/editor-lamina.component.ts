// Textos e estruturas de uma lamina. O contorno da estrutura escolhida e corrigido na propria imagem.
import { Component, computed, input, linkedSignal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LaminaRevisao, Ponto, Regiao } from '../../core/models/modelos';
import { urlImagem } from '../../core/services/atlas.service';
import { contornoNovo } from '../../shared/visualizador/contorno';
import { EditorContornoComponent } from '../../shared/visualizador/editor-contorno.component';
import { VisualizadorComponent } from '../../shared/visualizador/visualizador.component';

@Component({ selector: 'app-editor-lamina', imports: [FormsModule, EditorContornoComponent, VisualizadorComponent], templateUrl: './editor-lamina.component.html', styleUrl: './editor-lamina.component.scss' })
export class EditorLaminaComponent {
  lamina = input.required<LaminaRevisao>();
  private visor = viewChild.required(VisualizadorComponent);

  form = linkedSignal(() => ({ titulo: this.lamina().titulo, descricao: this.lamina().descricao ?? '', coloracao: this.lamina().coloracao ?? '' }));
  // Estruturas novas usam id negativo ate serem salvas
  regioes = linkedSignal<Regiao[]>(() => this.lamina().regioes.map((r) => ({ ...r })));
  selecionada = linkedSignal<number, number | null>({ source: () => this.lamina().id, computation: () => null });
  atual = computed(() => this.regioes().find((r) => r.id === this.selecionada()) ?? null);
  imagem = computed(() => urlImagem(this.lamina().id));

  mudar(id: number, novo: Partial<Regiao>): void {
    this.regioes.update((lista) => lista.map((r) => (r.id === id ? { ...r, ...novo } : r)));
  }

  escolher(r: Regiao): void {
    this.visor().focar(r);
  }

  criar(): void {
    const { cx, cy, zoom } = this.visor().olhando();
    const id = Math.min(0, ...this.regioes().map((r) => r.id)) - 1;
    const pontos: Ponto[] = contornoNovo([cx, cy], zoom, this.lamina().largura / this.lamina().altura);
    this.regioes.update((lista) => [...lista, { id, nome: '', descricao: '', pontos }]);
    this.selecionada.set(id);
  }

  remover(r: Regiao): void {
    if (!confirm(`Remover "${r.nome || 'estrutura sem nome'}"? Só vale depois de salvar.`)) return;
    this.regioes.update((lista) => lista.filter((x) => x.id !== r.id));
    this.selecionada.set(null);
  }

  desfazer(r: Regiao): void {
    const original = this.lamina().regioes.find((x) => x.id === r.id);
    if (original) this.mudar(r.id, original);
  }

  alterada = (r: Regiao) => JSON.stringify(r) !== JSON.stringify(this.lamina().regioes.find((x) => x.id === r.id));

  dados = () => ({ ...this.form(), regioes: this.regioes().map((r) => ({ id: r.id > 0 ? r.id : null, nome: r.nome, descricao: r.descricao, pontos: r.pontos })) });
  mudou = () => {
    const [f, l] = [this.form(), this.lamina()];
    return f.titulo !== l.titulo || f.descricao !== (l.descricao ?? '') || f.coloracao !== (l.coloracao ?? '') || this.regioes().length !== l.regioes.length || this.regioes().some(this.alterada);
  };
}
