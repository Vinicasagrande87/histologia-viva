// Preparacoes do orgao. A mesma pagina serve para "Laminas" e "Ultraestrutura" (dado "grupo" da rota).
import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lamina } from '../../core/models/modelos';
import { ModuloEstado } from '../modulo.estado';
import { LaminaComponent } from './lamina.component';

@Component({
  selector: 'app-laminas',
  imports: [RouterLink, LaminaComponent],
  template: `
    @if (atual(); as l) {
      <nav aria-label="Preparações">
        @for (item of lista(); track item.id) {
          <a [routerLink]="[]" [queryParams]="{ lamina: item.id }" [class.ativo]="item.id === l.id" [attr.aria-current]="item.id === l.id ? 'true' : null">{{ item.titulo }}</a>
        }
      </nav>
      <div class="linha entre">
        <h2>{{ l.titulo }}</h2>
        @if (l.alterada) {
          <button type="button" class="leve" [attr.aria-pressed]="comparando()" (click)="comparando.set(!comparando())">{{ comparando() ? 'Fechar comparação' : 'Comparar normal e alterada' }}</button>
        }
      </div>
      @if (l.descricao) {<p>{{ l.descricao }}</p>}

      @if (comparando() && l.alterada) {
        <div class="par">
          <section><h3>Normal</h3><app-lamina [lamina]="l" [empilhado]="true" /></section>
          <section><h3>Alterada</h3><app-lamina [lamina]="l.alterada" [empilhado]="true" /></section>
        </div>
      } @else {
        <app-lamina [lamina]="l" />
      }
    } @else {
      <p>Este módulo ainda não tem imagens nesta área.</p>
    }
  `,
  styles: `
    :host { display: grid; gap: 1.25rem; grid-template-columns: minmax(0, 1fr); }
    nav { display: flex; flex-wrap: wrap; gap: .5rem; }
    nav a { padding: .35rem .8rem; border: 1px solid var(--linha); border-radius: 6px; background: var(--cartao); color: var(--tinta); text-decoration: none; }
    nav a:hover { border-color: var(--violeta); }
    nav a.ativo { background: var(--violeta); border-color: var(--violeta); color: #fff; }
    h3 { margin: 0 0 .6rem; }
    .par { display: grid; gap: 1.5rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
    @media (max-width: 800px) { .par { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class LaminasPage {
  private estado = inject(ModuloEstado);

  grupo = input.required<Lamina['grupo']>(); // vem dos dados da rota
  lamina = input<string>(); // vem de ?lamina=
  lista = computed(() => this.estado.modulo()?.laminas.filter((l) => l.grupo === this.grupo()) ?? []);
  atual = computed(() => this.lista().find((l) => l.id === Number(this.lamina())) ?? this.lista()[0]);
  comparando = linkedSignal<number | undefined, boolean>({ source: () => this.atual()?.id, computation: () => false });
}
