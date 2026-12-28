// Imagens que intrigam: a pergunta vem primeiro e a resposta so aparece quando a pessoa pede
import { Component, computed, signal } from '@angular/core';
import { MISTERIOS } from './inicio.dados';

@Component({
  selector: 'app-misterio',
  template: `
    <div class="fotos">
      @for (m of misterios; track m.aumento) {
        <img [src]="m.imagem" width="1280" height="820" loading="lazy" [class.visivel]="$index === indice()" [attr.aria-hidden]="$index !== indice()" [alt]="'Microscopia eletrônica, aumento de ' + m.aumento" />
      }
    </div>
    <div class="painel">
      <div class="aumentos" role="group" aria-label="Aumento">
        @for (m of misterios; track m.aumento) {
          <button type="button" [class.ativo]="$index === indice()" [attr.aria-pressed]="$index === indice()" (click)="abrir($index)">{{ m.aumento }}</button>
        }
      </div>
      <div class="pergunta" aria-live="polite">
        <h2>{{ atual().pergunta }}</h2>
        @if (revelado()) {<p><strong>{{ atual().nome }}.</strong> {{ atual().resposta }}</p>}
      </div>
      @if (!revelado()) {<button type="button" class="acao" (click)="revelado.set(true)">Revelar</button>}
      @else {<button type="button" class="acao" (click)="abrir((indice() + 1) % misterios.length)">{{ indice() + 1 < misterios.length ? 'Ver a próxima' : 'Voltar à primeira' }}</button>}
    </div>
  `,
  styles: `
    :host { position: relative; display: grid; min-height: min(92vh, 820px); background: #0d0716; color: #fff; overflow: hidden; }
    .fotos, .painel { grid-area: 1 / 1; }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transform: scale(.94); transition: opacity .7s, transform 1.4s cubic-bezier(.2, .7, .2, 1); }
    img.visivel { opacity: 1; transform: none; }
    .fotos::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #0d0716f2 0, #0d0716b3 38%, #0d071600 68%); }
    .painel { position: relative; align-self: center; display: grid; gap: 1.6rem; justify-items: start; padding: 3.5rem max(1.25rem, calc((100% - 1180px) / 2)); }
    .aumentos { display: flex; flex-wrap: wrap; gap: .25rem 1.4rem; }
    .aumentos button { background: none; border: 0; border-bottom: 2px solid transparent; border-radius: 0; padding: .3rem 0; color: #d9cdea; font-weight: 400; }
    .aumentos button:hover { border-color: #ffffff66; }
    .aumentos button.ativo { color: #fff; font-weight: 600; border-color: #f0a3c0; }
    .pergunta { display: grid; gap: 1rem; align-content: start; max-width: 25rem; min-height: 15rem; }
    h2 { font-size: clamp(1.9rem, 3.6vw, 3rem); line-height: 1.1; letter-spacing: -.015em; text-wrap: balance; }
    p { font-size: 1.1rem; color: #e9e2f3; animation: surgir .5s; }
    .acao { background: #fff; color: var(--violeta-escuro); border-color: #fff; padding: .7rem 1.5rem; }
    .acao:hover:not(:disabled) { background: #fbdce8; }
    @keyframes surgir { from { opacity: 0; transform: translateY(8px); } }
    @media (max-width: 860px) {
      :host { min-height: 0; }
      .fotos { position: relative; aspect-ratio: 1.15; }
      .fotos::after { background: linear-gradient(#0d071600 60%, #0d0716); }
      .painel { grid-area: 2 / 1; padding-top: 1rem; padding-bottom: 3rem; }
      .pergunta { min-height: 13rem; }
    }
    @media (prefers-reduced-motion: reduce) { img { transition: none; } p { animation: none; } }
  `,
})
export class MisterioComponent {
  misterios = MISTERIOS;
  indice = signal(0);
  revelado = signal(false);
  atual = computed(() => MISTERIOS[this.indice()]);

  abrir(indice: number): void {
    this.indice.set(indice);
    this.revelado.set(false);
  }
}
