// Lista dos modulos do atlas
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrgaoResumo } from '../core/models/modelos';
import { AtlasService } from '../core/services/atlas.service';
import { mensagemErro } from '../shared/formatos';
import { TopoComponent } from '../shared/topo.component';

@Component({
  selector: 'app-atlas',
  imports: [RouterLink, TopoComponent],
  template: `
    <app-topo />
    <main class="conteudo">
      <h1>Atlas</h1>
      @if (erro()) {
        <section class="cartao">
          <h2>Atlas indisponível para a sua conta</h2>
          <p role="alert">{{ erro() }}</p>
          <p><a routerLink="/conta">Ver a situação do meu acesso</a></p>
        </section>
      } @else {
        <ul>
          @for (o of orgaos(); track o.slug) {
            <li>
              @if (o.publicado) {<a [routerLink]="['/atlas', o.slug]">{{ o.nome }}</a>}
              @else {<span class="suave">{{ o.nome }}</span> <span class="selo">Em preparação</span>}
            </li>
          }
        </ul>
      }
    </main>
  `,
  styles: `
    ul { list-style: none; margin: 0; padding: 0; columns: 2 320px; column-gap: 3rem; }
    li { break-inside: avoid; display: flex; justify-content: space-between; align-items: center; gap: 1rem; min-height: 3.2rem; border-bottom: 1px solid var(--linha); }
    a { font: 600 1.15rem Georgia, serif; }
  `,
})
export class AtlasPage {
  orgaos = signal<OrgaoResumo[]>([]);
  erro = signal<string | null>(null);

  constructor() {
    inject(AtlasService).orgaos().subscribe({ next: (r) => this.orgaos.set(r.orgaos), error: (e) => this.erro.set(mensagemErro(e)) });
  }
}
