// Enunciado, explicacao e resposta de uma questao. A resposta e escolhida clicando na lamina.
import { Component, computed, input, linkedSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LaminaRevisao, QuestaoRevisao } from '../../core/models/modelos';
import { urlImagem } from '../../core/services/atlas.service';
import { VisualizadorComponent } from '../../shared/visualizador/visualizador.component';

@Component({
  selector: 'app-editor-questao',
  imports: [FormsModule, VisualizadorComponent],
  template: `
    <label>Enunciado <input name="enunciado" maxlength="1000" [(ngModel)]="form().enunciado" /></label>
    <app-visualizador [src]="imagem()" [descricao]="lamina().titulo" [largura]="lamina().largura" [altura]="lamina().altura" [regioes]="lamina().regioes" [marcas]="marcas()" [selecionada]="resposta()" (selecionadaChange)="escolher($event)" />
    <label>Resposta certa
      <select name="resposta" [(ngModel)]="resposta">
        @for (r of lamina().regioes; track r.id) {<option [ngValue]="r.id">{{ r.nome }}</option>}
      </select>
    </label>
    <p class="suave">A resposta está em verde. Para trocar, escolha na lista ou clique em outra estrutura. Os contornos são corrigidos na lâmina "{{ lamina().titulo }}".</p>
    <label>Explicação mostrada depois da resposta <textarea name="explicacao" maxlength="2000" [(ngModel)]="form().explicacao"></textarea></label>
  `,
  styles: ':host { display: grid; gap: 1rem; grid-template-columns: minmax(0, 1fr); } textarea { min-height: 5rem; }',
})
export class EditorQuestaoComponent {
  questao = input.required<QuestaoRevisao>();
  lamina = input.required<LaminaRevisao>();

  form = linkedSignal(() => ({ enunciado: this.questao().enunciado, explicacao: this.questao().explicacao ?? '' }));
  resposta = linkedSignal(() => this.questao().regiao_id);
  imagem = computed(() => urlImagem(this.lamina().id));
  marcas = computed<Record<number, 'certa'>>(() => ({ [this.resposta()]: 'certa' }));

  escolher(id: number | null): void {
    if (id !== null) this.resposta.set(id);
  }

  dados = () => ({ ...this.form(), regiao_id: this.resposta() });
  mudou = () => {
    const q = this.questao();
    return this.form().enunciado !== q.enunciado || this.form().explicacao !== (q.explicacao ?? '') || this.resposta() !== q.regiao_id;
  };
}
