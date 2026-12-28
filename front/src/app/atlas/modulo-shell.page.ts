// Casca de um modulo: nome do orgao e as areas que ele tem
import { Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { EMPTY, catchError, switchMap } from 'rxjs';
import { AtlasService } from '../core/services/atlas.service';
import { AvisoComponent } from '../shared/aviso.component';
import { mensagemErro } from '../shared/formatos';
import { TopoComponent } from '../shared/topo.component';
import { ModuloEstado } from './modulo.estado';

@Component({
  selector: 'app-modulo-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, AvisoComponent, TopoComponent],
  providers: [ModuloEstado],
  template: `
    <app-topo />
    <main class="conteudo">
      <p><a routerLink="/atlas">Todos os módulos</a></p>
      <app-aviso [erro]="erro()" />
      @if (modulo(); as m) {
        <h1>{{ m.orgao.nome }}</h1>
        @if (m.em_revisao) {<p class="revisao"><strong>Conteúdo em revisão.</strong> Imagens, contornos, textos e questões ainda não foram conferidos pelo Dr. Bruno S. Adami.</p>}
        <nav aria-label="Áreas do módulo">
          @for (a of areas(); track a.link) {
            <a [routerLink]="a.link" routerLinkActive="ativo" ariaCurrentWhenActive="page" [routerLinkActiveOptions]="exata">{{ a.titulo }}</a>
          }
        </nav>
        <router-outlet />
      }
    </main>
  `,
  styles: `
    .revisao { padding: .7rem 1rem; border-radius: 6px; background: #fff0b3; }
    router-outlet { position: absolute; }
    nav { display: flex; flex-wrap: wrap; gap: .25rem 1.5rem; border-bottom: 1px solid var(--linha); }
    nav a { padding: .5rem 0; color: var(--tinta); text-decoration: none; border-bottom: 3px solid transparent; }
    nav a:hover { border-color: var(--linha); }
    nav a.ativo { border-color: var(--eosina); font-weight: 600; }
  `,
})
export class ModuloShellPage {
  private atlas = inject(AtlasService);
  private estado = inject(ModuloEstado);

  orgao = input.required<string>(); // vem da rota
  modulo = this.estado.modulo;
  erro = signal<string | null>(null);
  // Ignora ?lamina= ao decidir qual area esta aberta
  exata = { paths: 'exact', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored' } as const;

  areas = computed(() => {
    const m = this.modulo();
    if (!m) return [];
    const base = `/atlas/${m.orgao.slug}`;
    return [
      { titulo: 'Lâminas', link: base, tem: m.laminas.some((l) => l.grupo === 'lamina') },
      { titulo: 'Néfron vivo', link: `${base}/nefron`, tem: m.etapas_nefron.length > 0 },
      { titulo: 'Ultraestrutura', link: `${base}/ultraestrutura`, tem: m.laminas.some((l) => l.grupo === 'ultraestrutura') },
      { titulo: 'Prática', link: `${base}/pratica`, tem: m.total_questoes > 0 },
    ].filter((a) => a.tem);
  });

  constructor() {
    toObservable(this.orgao)
      .pipe(
        switchMap((slug) => {
          this.modulo.set(null);
          this.erro.set(null);
          return this.atlas.modulo(slug).pipe(
            catchError((e) => {
              this.erro.set(mensagemErro(e));
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((m) => this.modulo.set(m));
  }
}
