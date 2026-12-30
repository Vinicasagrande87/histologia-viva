// Revisao: andamento de cada modulo
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ResumoRevisao } from '../../core/models/modelos';
import { RevisaoService } from '../../core/services/revisao.service';
import { AvisoComponent } from '../../shared/aviso.component';
import { mensagemErro } from '../../shared/formatos';

@Component({
  selector: 'app-revisao',
  imports: [RouterLink, AvisoComponent],
  template: `
    <div class="conteudo">
      <div>
        <h1>Revisão do conteúdo</h1>
        <p class="suave">Corrija textos, contornos e questões e aprove cada item. Quando tudo estiver aprovado, o aviso "Conteúdo em revisão" some do módulo.</p>
      </div>
      <app-aviso [erro]="erro()" />
      @if (modulos(); as lista) {
        <ul>
          @for (m of lista; track m.slug) {
            <li>
              <h2><a [routerLink]="m.slug">{{ m.nome }}</a></h2>
              <progress [value]="m.revisados" [max]="m.total" [attr.aria-label]="'Andamento de ' + m.nome"></progress>
              <span>{{ m.revisados }} de {{ m.total }} aprovados</span>
            </li>
          } @empty {<li>Nenhum módulo tem conteúdo ainda.</li>}
        </ul>
        <p class="suave">Os outros módulos aparecem aqui quando receberem conteúdo.</p>
      }
    </div>
  `,
  styles: `
    ul { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--linha); }
    li { display: flex; flex-wrap: wrap; gap: .5rem 1.5rem; align-items: center; padding: 1rem 0; border-bottom: 1px solid var(--linha); }
    h2 { flex: 1 1 12rem; }
    progress { flex: 0 1 16rem; accent-color: var(--violeta); }
  `,
})
export class RevisaoPage {
  modulos = signal<ResumoRevisao[] | null>(null);
  erro = signal<string | null>(null);

  constructor() {
    inject(RevisaoService).modulos().subscribe({ next: (m) => this.modulos.set(m), error: (e) => this.erro.set(mensagemErro(e)) });
  }
}
