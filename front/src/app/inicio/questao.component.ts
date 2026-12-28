// Questao de demonstracao da pagina inicial. As questoes de verdade sao corrigidas pelo servidor.
import { Component, signal } from '@angular/core';
import { QUESTAO } from './inicio.dados';

@Component({
  selector: 'app-questao-amostra',
  template: `
    <p class="enunciado" id="enunciado-amostra">{{ q.enunciado }}</p>
    <svg viewBox="0 0 860 540" role="group" aria-labelledby="enunciado-amostra">
      <image href="inicio/medula.jpg" width="860" height="540" />
      @for (o of q.opcoes; track o.nome) {
        <polygon [attr.points]="o.pontos" role="button" tabindex="0" [attr.aria-label]="'Contorno ' + ($index + 1)" [attr.aria-pressed]="escolha() === o.nome"
          [class.certa]="escolha() && o.nome === q.certa" [class.errada]="escolha() === o.nome && o.nome !== q.certa"
          (click)="escolha.set(o.nome)" (keydown.enter)="escolha.set(o.nome)" (keydown.space)="escolha.set(o.nome); $event.preventDefault()" />
      }
    </svg>
    <p class="retorno" role="status">
      @if (!escolha()) {Clique em um dos três contornos.}
      @else if (escolha() === q.certa) {<strong>Certa.</strong> {{ q.explicacao }}}
      @else {<strong>Ainda não.</strong> Você marcou: {{ escolha()!.toLowerCase() }}. A resposta está em verde.}
    </p>
  `,
  styles: `
    :host { display: grid; gap: .8rem; grid-template-columns: minmax(0, 1fr); }
    .enunciado { font-weight: 600; }
    svg { display: block; width: 100%; border-radius: 6px; }
    polygon { fill: transparent; stroke: #fff; stroke-width: 4; stroke-linejoin: round; cursor: pointer; filter: drop-shadow(0 0 2px #1f1035) drop-shadow(0 0 2px #1f1035); }
    polygon:hover, polygon:focus-visible { fill: #ffffff66; }
    polygon:focus-visible { outline: none; stroke: #ffe066; stroke-width: 7; }
    polygon.certa { fill: #37c98399; stroke: #0c5a37; }
    polygon.errada { fill: #e0405f80; stroke: #7d1229; }
    .retorno { min-height: 3rem; }
  `,
})
export class QuestaoAmostraComponent {
  q = QUESTAO;
  escolha = signal<string | null>(null);
}
