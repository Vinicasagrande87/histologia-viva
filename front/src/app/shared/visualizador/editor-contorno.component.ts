// Alcas para corrigir um contorno. Vai dentro do <app-visualizador>, por cima da imagem.
// Arrastar um ponto move; arrastar o ponto do meio de um lado cria outro; clique duplo ou Delete remove.
import { Component, ElementRef, computed, inject, model } from '@angular/core';
import { Ponto } from '../../core/models/modelos';
import { deslocar, inserirPonto, moverPonto, removerPonto } from './contorno';

@Component({
  selector: 'app-editor-contorno',
  host: { '(pointermove)': 'arrastar($event)', '(pointerup)': 'soltar()', '(pointercancel)': 'soltar()' },
  template: `
    @for (m of meios(); track $index) {
      <button type="button" class="meio" tabindex="-1" aria-hidden="true" [style.left.%]="m[0] * 100" [style.top.%]="m[1] * 100" (pointerdown)="criar($event, $index)"></button>
    }
    @for (p of pontos(); track $index) {
      <button type="button" class="ponto" [attr.aria-label]="'Ponto ' + ($index + 1) + ' de ' + pontos().length" [style.left.%]="p[0] * 100" [style.top.%]="p[1] * 100"
        (pointerdown)="pegar($event, $index)" (keydown)="tecla($event, $index)"></button>
    }
    <button type="button" class="tudo" aria-label="Mover o contorno inteiro" [style.left.%]="centro()[0] * 100" [style.top.%]="centro()[1] * 100" (pointerdown)="pegar($event, null)" (keydown)="tecla($event, null)">✥</button>
  `,
  styles: `
    :host { position: absolute; inset: 0; pointer-events: none; }
    button { position: absolute; transform: translate(-50%, -50%); padding: 0; border-radius: 50%; pointer-events: all; touch-action: none; }
    .ponto { width: 15px; height: 15px; background: #fff; border: 3px solid var(--violeta); cursor: move; }
    .ponto:hover:not(:disabled), .ponto:focus-visible { background: #ffe066; }
    .meio { width: 10px; height: 10px; background: #55358c99; border: 1px solid #fff; cursor: copy; }
    .meio:hover:not(:disabled) { background: var(--eosina); }
    .tudo { width: 28px; height: 28px; line-height: 1; font-size: 1rem; background: #fff; color: var(--violeta); cursor: move; }
    .tudo:hover:not(:disabled) { background: #ffe066; }
    @media (pointer: coarse) { .ponto { width: 24px; height: 24px; } .meio { width: 18px; height: 18px; } }
  `,
})
export class EditorContornoComponent {
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  pontos = model.required<Ponto[]>();
  meios = computed(() => this.pontos().map((p, i, lista): Ponto => {
    const proximo = lista[(i + 1) % lista.length];
    return [(p[0] + proximo[0]) / 2, (p[1] + proximo[1]) / 2];
  }));
  centro = computed((): Ponto => {
    const meio = (eixo: 0 | 1) => {
      const valores = this.pontos().map((p) => p[eixo]);
      return (Math.min(...valores) + Math.max(...valores)) / 2;
    };
    return [meio(0), meio(1)];
  });

  // Ponto que esta sendo arrastado; null = o contorno inteiro
  private alvo: { indice: number | null; ultima: Ponto } | null = null;
  private toque = { indice: -1, quando: 0 };

  pegar(e: PointerEvent, indice: number | null): void {
    e.stopPropagation(); // senao o visualizador arrasta a imagem
    if (e.button !== 0) return;
    if (indice !== null) {
      const duplo = this.toque.indice === indice && e.timeStamp - this.toque.quando < 350;
      this.toque = duplo ? { indice: -1, quando: 0 } : { indice, quando: e.timeStamp };
      if (duplo) return this.pontos.set(removerPonto(this.pontos(), indice));
    }
    this.alvo = { indice, ultima: this.posicao(e) };
    this.el.setPointerCapture(e.pointerId);
  }

  criar(e: PointerEvent, indice: number): void {
    e.stopPropagation();
    if (e.button !== 0) return;
    this.pontos.set(inserirPonto(this.pontos(), indice, this.meios()[indice]));
    this.alvo = { indice: indice + 1, ultima: this.posicao(e) };
    this.el.setPointerCapture(e.pointerId);
  }

  arrastar(e: PointerEvent): void {
    if (!this.alvo) return;
    const agora = this.posicao(e);
    const { indice, ultima } = this.alvo;
    this.pontos.set(indice === null ? deslocar(this.pontos(), agora[0] - ultima[0], agora[1] - ultima[1]) : moverPonto(this.pontos(), indice, agora));
    this.alvo.ultima = agora;
  }

  soltar(): void {
    this.alvo = null;
  }

  tecla(e: KeyboardEvent, indice: number | null): void {
    const passo = e.shiftKey ? 0.02 : 0.002;
    const setas: Record<string, Ponto> = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, -passo], ArrowDown: [0, passo] };
    const seta = setas[e.key];
    if (seta) {
      const p = this.pontos();
      this.pontos.set(indice === null ? deslocar(p, ...seta) : moverPonto(p, indice, [p[indice][0] + seta[0], p[indice][1] + seta[1]]));
    } else if (indice !== null && (e.key === 'Delete' || e.key === 'Backspace')) this.pontos.set(removerPonto(this.pontos(), indice));
    else if (indice !== null && e.key === 'Enter') this.pontos.set(inserirPonto(this.pontos(), indice, this.meios()[indice]));
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  private posicao(e: PointerEvent): Ponto {
    const r = this.el.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  }
}
