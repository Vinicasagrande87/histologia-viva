// Nefron vivo: desenho esquematico com o filtrado percorrendo as 6 etapas.
// Os textos vem do banco. O movimento e so ilustrativo e nao representa valores medidos.
import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal, viewChildren } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TrechoNefron } from '../../core/models/modelos';
import { ModuloEstado } from '../modulo.estado';
import { TRECHOS } from './trechos';

const PARTICULAS = 28;
const GOTAS = 8;

@Component({ selector: 'app-nefron', imports: [FormsModule], templateUrl: './nefron.page.html', styleUrl: './nefron.page.scss' })
export class NefronPage {
  trechos = TRECHOS;
  etapas = inject(ModuloEstado).modulo()!.etapas_nefron;
  chave = signal<TrechoNefron>(this.etapas[0]?.chave ?? 'corpusculo');
  indice = computed(() => this.etapas.findIndex((e) => e.chave === this.chave()));
  etapa = computed(() => this.etapas[this.indice()]);

  rodando = signal(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  velocidade = signal(1);
  vasopressina = signal(false);
  private fase = signal(0); // cresce com o tempo; 1 = uma volta completa

  private caminhos = viewChildren<ElementRef<SVGPathElement>>('caminho');
  // Preenchido depois do primeiro desenho: antes disso os caminhos ainda nao tem forma e medem zero
  private medidas = signal<{ el: SVGPathElement; tamanho: number }[]>([]);

  particulas = computed(() => {
    const itens = this.medidas();
    const total = itens.reduce((soma, i) => soma + i.tamanho, 0);
    if (!total) return [];
    return Array.from({ length: PARTICULAS }, (_, n) => {
      let resto = ((this.fase() + n / PARTICULAS) % 1) * total;
      const trecho = itens.find((i) => resto <= i.tamanho || ((resto -= i.tamanho), false)) ?? itens[itens.length - 1];
      const { x, y } = trecho.el.getPointAtLength(resto);
      return { x, y };
    });
  });

  // Agua saindo do ducto coletor quando a vasopressina esta ligada
  gotas = computed(() => {
    if (!this.vasopressina()) return [];
    return Array.from({ length: GOTAS }, (_, n) => {
      const avanco = (this.fase() * 6 + n * 0.37) % 1;
      return { x: 696 + avanco * 70, y: 240 + n * 40, opacidade: 1 - avanco };
    });
  });

  constructor() {
    let quadro = 0;
    let anterior = 0;
    const animar = (agora: number) => {
      const passou = Math.min(agora - anterior, 100); // aba em segundo plano nao da um salto
      anterior = agora;
      if (this.rodando()) this.fase.update((f) => f + (passou / 14000) * this.velocidade());
      quadro = requestAnimationFrame(animar);
    };
    afterNextRender(() => {
      this.medidas.set(this.caminhos().map(({ nativeElement: el }) => ({ el, tamanho: el.getTotalLength() })));
      quadro = requestAnimationFrame(animar);
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(quadro));
  }

  passo(delta: number): void {
    const proxima = this.etapas[this.indice() + delta];
    if (proxima) this.chave.set(proxima.chave);
  }
}
