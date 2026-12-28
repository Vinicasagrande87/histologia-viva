// Uma preparacao: imagem, lista de estruturas ligada a imagem e painel de fonte e licenca
import { Component, computed, input, linkedSignal } from '@angular/core';
import { Lamina } from '../../core/models/modelos';
import { urlImagem } from '../../core/services/atlas.service';
import { VisualizadorComponent } from '../../shared/visualizador/visualizador.component';

@Component({ selector: 'app-lamina', imports: [VisualizadorComponent], templateUrl: './lamina.component.html', styleUrl: './lamina.component.scss' })
export class LaminaComponent {
  lamina = input.required<Lamina>();
  empilhado = input(false); // true = lista embaixo da imagem (usado na comparacao)

  imagem = computed(() => urlImagem(this.lamina().id));
  selecionada = linkedSignal<number, number | null>({ source: () => this.lamina().id, computation: () => null });
  regiao = computed(() => this.lamina().regioes.find((r) => r.id === this.selecionada()) ?? null);
}
