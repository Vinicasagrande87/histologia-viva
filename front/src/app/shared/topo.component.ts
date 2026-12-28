// Barra superior das paginas de quem esta logado
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-topo',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header>
      <a class="marca" routerLink="/">Histologia Viva</a>
      <nav aria-label="Principal">
        <a routerLink="/atlas" routerLinkActive="ativo">Atlas</a>
        <a routerLink="/conta" routerLinkActive="ativo">Minha conta</a>
        @if (auth.ehAdmin()) {<a routerLink="/admin" routerLinkActive="ativo">Administração</a>}
        <button type="button" (click)="sair()">Sair</button>
      </nav>
    </header>
  `,
  styles: `
    header { background: var(--violeta-escuro); color: #fff; padding: .8rem 1.25rem; display: flex; flex-wrap: wrap; gap: .5rem 1.5rem; justify-content: space-between; align-items: center; }
    a { color: #fff; text-decoration: none; }
    .marca { font: 600 1.25rem Georgia, serif; }
    nav { display: flex; flex-wrap: wrap; gap: .35rem 1.25rem; align-items: center; }
    nav a { padding: .25rem 0; border-bottom: 2px solid transparent; }
    nav a.ativo, nav a:hover { border-color: #f0a3c0; }
    button { background: transparent; border-color: #ffffff80; padding: .25rem .8rem; }
  `,
})
export class TopoComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  sair(): void {
    this.auth.sair().subscribe(() => this.router.navigateByUrl('/entrar'));
  }
}
