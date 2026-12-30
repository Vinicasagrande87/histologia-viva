// Casca da administracao: menu lateral (vira faixa no celular) e a tela escolhida
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TopoComponent } from '../shared/topo.component';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, TopoComponent],
  template: `
    <app-topo />
    <div class="area">
      <nav aria-label="Administração">
        @for (item of itens; track item.link) {
          <a [routerLink]="item.link" routerLinkActive="ativo" ariaCurrentWhenActive="page" [routerLinkActiveOptions]="{ exact: item.link === '/admin' }">{{ item.titulo }}</a>
        }
      </nav>
      <main><router-outlet /></main>
    </div>
  `,
  styles: `
    .area { display: grid; grid-template-columns: 210px minmax(0, 1fr); min-height: calc(100vh - 60px); }
    nav { background: #f1ecf6; border-right: 1px solid var(--linha); padding: 1.5rem .75rem; display: flex; flex-direction: column; gap: .15rem; }
    a { padding: .55rem .8rem; border-radius: 6px; color: var(--tinta); text-decoration: none; }
    a:hover { background: #e4dbee; }
    a.ativo { background: var(--violeta); color: #fff; }
    @media (max-width: 800px) {
      .area { grid-template-columns: minmax(0, 1fr); align-content: start; }
      nav { flex-flow: row wrap; padding: .6rem; border-right: 0; border-bottom: 1px solid var(--linha); }
      a { padding: .4rem .7rem; }
    }
  `,
})
export class AdminShellPage {
  itens = [
    { titulo: 'Resumo', link: '/admin' },
    { titulo: 'Revisão', link: '/admin/revisao' },
    { titulo: 'Participantes', link: '/admin/participantes' },
    { titulo: 'Planos', link: '/admin/planos' },
    { titulo: 'Pedidos', link: '/admin/pedidos' },
    { titulo: 'Pagamentos', link: '/admin/pagamentos' },
    { titulo: 'Histórico', link: '/admin/historico' },
  ];
}
