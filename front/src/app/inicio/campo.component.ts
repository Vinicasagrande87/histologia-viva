// Lamina de demonstracao no campo redondo do microscopio: escolher uma estrutura escurece o resto
import { Component, computed, signal } from '@angular/core';
import { CORPUSCULO, Estrutura } from './inicio.dados';

// Troca os cantos do contorno por curvas que passam pelo meio de cada lado
function suavizar(pontos: string): string {
  const p = pontos.split(' ').map((par) => par.split(',').map(Number));
  const meio = (i: number) => [0, 1].map((e) => (p[i][e] + p[(i + 1) % p.length][e]) / 2).join(' ');
  return `M${meio(p.length - 1)}` + p.map((ponto, i) => ` Q${ponto.join(' ')} ${meio(i)}`).join('') + 'Z';
}

@Component({
  selector: 'app-campo',
  template: `
    <figure>
      <div class="campo">
        <img src="inicio/corpusculo.jpg" width="1100" height="1100" fetchpriority="high" alt="Lâmina de corpúsculo renal corada por PAS, vista ao microscópio" />
        <svg viewBox="0 0 994 994" aria-hidden="true">
          @if (atual()) {<path class="sombra" fill-rule="evenodd" [attr.d]="'M0 0H994V994H0Z ' + contorno()" /><path class="contorno" [attr.d]="contorno()" />}
          @for (e of estruturas; track e.nome) {<polygon class="alvo" [attr.points]="e.pontos" (click)="escolher(e)" />}
        </svg>
      </div>
      <figcaption>
        <div class="opcoes" role="group" aria-label="Estruturas da lâmina">
          @for (e of estruturas; track e.nome) {
            <button type="button" [class.ativo]="e === atual()" [attr.aria-pressed]="e === atual()" (click)="escolher(e)">{{ e.nome }}</button>
          }
        </div>
        <p aria-live="polite">{{ atual()?.texto ?? 'Escolha uma estrutura na lista ou na lâmina.' }}</p>
      </figcaption>
    </figure>
  `,
  styles: `
    figure { margin: 0; display: grid; gap: 1.25rem; justify-items: center; }
    .campo { position: relative; width: min(100%, 560px, 66vh); min-width: min(100%, 300px); aspect-ratio: 1; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 10px #150a26, 0 0 0 11px #ffffff2e, 0 0 90px #b8336a59; animation: abrir 1.1s cubic-bezier(.2, .7, .2, 1); }
    img, svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .campo::after { content: ''; position: absolute; inset: 0; border-radius: 50%; box-shadow: inset 0 0 50px #1a0c2e8c; pointer-events: none; }
    .sombra { fill: #1a0c2e; opacity: .62; }
    .contorno { fill: none; stroke: #fff; stroke-width: 4; stroke-linejoin: round; }
    .alvo { fill: transparent; cursor: pointer; }
    .alvo:hover { stroke: #fff; stroke-width: 3; stroke-dasharray: 9 7; }
    figcaption { display: grid; gap: .7rem; justify-items: center; text-align: center; }
    .opcoes { display: flex; flex-wrap: wrap; gap: .25rem 1.1rem; justify-content: center; }
    button { background: none; border: 0; border-bottom: 2px solid transparent; border-radius: 0; padding: .3rem 0; color: #d9cdea; font-weight: 400; }
    button:hover:not(:disabled) { background: none; color: #fff; border-color: #ffffff66; }
    button.ativo { color: #fff; font-weight: 600; border-color: #f0a3c0; }
    p { color: #d9cdea; min-height: 1.5rem; }
    @keyframes abrir { from { clip-path: circle(0); } to { clip-path: circle(60%); } }
    @media (prefers-reduced-motion: reduce) { .campo { animation: none; } }
  `,
})
export class CampoComponent {
  estruturas = CORPUSCULO;
  atual = signal<Estrutura | null>(CORPUSCULO[0]);
  contorno = computed(() => suavizar(this.atual()?.pontos ?? ''));

  escolher(e: Estrutura): void {
    this.atual.update((a) => (a === e ? null : e));
  }
}
