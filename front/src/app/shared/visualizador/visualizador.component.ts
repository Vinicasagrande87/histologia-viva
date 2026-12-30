// Visualizador unico, usado por todos os orgaos: zoom (botoes, roda, pinca, teclado), arrastar,
// enquadrar e contornos clicaveis.
import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, linkedSignal, model, signal, viewChild } from '@angular/core';
import { Contorno } from '../../core/models/modelos';
import { ENQUADRADA, Tamanho, Vista, ZOOM_MAXIMO, aproximar, centralizar, limitar, mover, tamanhoNaTela } from './vista';

@Component({ selector: 'app-visualizador', templateUrl: './visualizador.component.html', styleUrl: './visualizador.component.scss' })
export class VisualizadorComponent {
  src = input.required<string>();
  descricao = input.required<string>(); // texto alternativo da imagem
  largura = input.required<number>();
  altura = input.required<number>();
  regioes = input<Contorno[]>([]);
  marcas = input<Record<number, 'certa' | 'errada'>>({}); // usado na correcao da pratica
  podeOcultar = input(true);
  bloqueado = input(false); // true = nao deixa trocar a selecao
  selecionada = model<number | null>(null);

  contornos = signal(true);
  // Trocou de imagem: volta a enquadrar e esquece a falha da anterior
  private vista = linkedSignal<string, Vista>({ source: this.src, computation: () => ENQUADRADA });
  falhou = linkedSignal<string, boolean>({ source: this.src, computation: () => false });

  private area = viewChild.required<ElementRef<HTMLElement>>('area');
  private caixa = signal<Tamanho>({ w: 0, h: 0 });
  private imagem = computed<Tamanho>(() => ({ w: this.largura(), h: this.altura() }));

  private vistaValida = computed(() => limitar(this.vista(), this.caixa(), this.imagem()));
  zoom = computed(() => this.vistaValida().zoom);
  olhando = this.vistaValida; // centro e zoom atuais, usado ao criar um contorno
  noMaximo = computed(() => this.zoom() >= ZOOM_MAXIMO);
  palco = computed(() => {
    const v = this.vistaValida();
    const { w, h } = tamanhoNaTela(v, this.caixa(), this.imagem());
    return { w, h, x: this.caixa().w / 2 - v.cx * w, y: this.caixa().h / 2 - v.cy * h };
  });
  poligonos = computed(() =>
    this.regioes().map((r, i) => ({
      id: r.id,
      rotulo: r.nome ?? `Estrutura ${i + 1}`,
      pontos: r.pontos.map(([x, y]) => `${x * this.largura()},${y * this.altura()}`).join(' '),
    })),
  );

  private ponteiros = new Map<number, { x: number; y: number }>();
  private inicio = { x: 0, y: 0 };
  arrastando = signal(false);

  constructor() {
    const destruir = inject(DestroyRef);
    afterNextRender(() => {
      const observador = new ResizeObserver(([e]) => this.caixa.set({ w: e.contentRect.width, h: e.contentRect.height }));
      observador.observe(this.area().nativeElement);
      destruir.onDestroy(() => observador.disconnect());
    });
  }

  enquadrar(): void {
    this.vista.set(ENQUADRADA);
  }

  ampliar(fator: number, x = this.caixa().w / 2, y = this.caixa().h / 2): void {
    this.vista.set(aproximar(this.vistaValida(), fator, x, y, this.caixa(), this.imagem()));
  }

  // Chamado pela lista de estruturas
  focar(regiao: Contorno): void {
    this.contornos.set(true);
    this.selecionada.set(regiao.id);
    this.vista.set(centralizar(this.vistaValida(), regiao.pontos, this.caixa(), this.imagem()));
  }

  selecionar(id: number): void {
    if (this.bloqueado() || this.arrastando()) return;
    this.selecionada.set(id);
  }

  tecla(e: KeyboardEvent): void {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const passo = 60;
    const acoes: Record<string, () => void> = {
      '+': () => this.ampliar(1.4),
      '=': () => this.ampliar(1.4),
      '-': () => this.ampliar(1 / 1.4),
      '0': () => this.enquadrar(),
      ArrowLeft: () => this.arrastar(passo, 0),
      ArrowRight: () => this.arrastar(-passo, 0),
      ArrowUp: () => this.arrastar(0, passo),
      ArrowDown: () => this.arrastar(0, -passo),
    };
    if (!acoes[e.key]) return;
    e.preventDefault();
    acoes[e.key]();
  }

  roda(e: WheelEvent): void {
    e.preventDefault();
    const { x, y } = this.posicao(e);
    const pixels = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY; // o Firefox pode informar em linhas
    this.ampliar(Math.exp(-Math.max(-200, Math.min(200, pixels)) * 0.002), x, y);
  }

  apertar(e: PointerEvent): void {
    if (e.button !== 0) return;
    this.ponteiros.set(e.pointerId, this.posicao(e));
    this.inicio = this.posicao(e);
    if (this.ponteiros.size === 1) this.arrastando.set(false);
  }

  deslizar(e: PointerEvent): void {
    const antes = this.ponteiros.get(e.pointerId);
    if (!antes) return;
    const agora = this.posicao(e);
    // So vira arrasto depois de alguns pixels; antes disso ainda pode ser um clique no contorno
    if (!this.arrastando() && Math.hypot(agora.x - this.inicio.x, agora.y - this.inicio.y) < 5) return;
    if (!this.arrastando()) {
      this.arrastando.set(true);
      for (const id of this.ponteiros.keys()) this.area().nativeElement.setPointerCapture(id);
    }
    const outro = [...this.ponteiros].find(([id]) => id !== e.pointerId)?.[1];
    this.ponteiros.set(e.pointerId, agora);
    if (outro) {
      // Dois dedos: a distancia entre eles define o zoom
      const distancia = (p: { x: number; y: number }) => Math.max(Math.hypot(p.x - outro.x, p.y - outro.y), 1);
      this.ampliar(distancia(agora) / distancia(antes), (agora.x + outro.x) / 2, (agora.y + outro.y) / 2);
    } else {
      this.arrastar(agora.x - antes.x, agora.y - antes.y);
    }
  }

  soltar(e: PointerEvent): void {
    this.ponteiros.delete(e.pointerId);
    // O clique chega logo depois de soltar: so libera a selecao em seguida
    if (!this.ponteiros.size) setTimeout(() => !this.ponteiros.size && this.arrastando.set(false));
  }

  private arrastar(dx: number, dy: number): void {
    this.vista.set(mover(this.vistaValida(), dx, dy, this.caixa(), this.imagem()));
  }

  private posicao(e: MouseEvent): { x: number; y: number } {
    const r = this.area().nativeElement.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
}
