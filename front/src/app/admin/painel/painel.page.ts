// Resumo da gestao de acessos
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Resumo } from '../../core/models/modelos';
import { AdminService } from '../../core/services/admin.service';
import { AvisoComponent } from '../../shared/aviso.component';
import { mensagemErro } from '../../shared/formatos';

@Component({
  selector: 'app-painel',
  imports: [RouterLink, AvisoComponent],
  template: `
    <div class="conteudo">
      <h1>Gestão de acessos</h1>
      <app-aviso [erro]="erro()" />
      <dl>
        @for (n of numeros(); track n.titulo) {
          <div><dt>{{ n.titulo }}</dt><dd>{{ n.valor }}</dd></div>
        }
      </dl>
      <p><a class="botao" routerLink="/admin/participantes">Ver participantes</a></p>
    </div>
  `,
  styles: `
    dl { margin: 0; border-top: 1px solid var(--linha); }
    dl > div { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; padding: .8rem 0; border-bottom: 1px solid var(--linha); }
    dd { margin: 0; font: 600 1.5rem Georgia, serif; font-variant-numeric: lining-nums tabular-nums; }
  `,
})
export class PainelPage {
  resumo = signal<Resumo | null>(null);
  erro = signal<string | null>(null);
  numeros = computed(() => {
    const r = this.resumo();
    if (!r) return [];
    return [
      { titulo: 'Participantes cadastrados', valor: r.participantes },
      { titulo: 'Pessoas com acesso vigente', valor: r.com_acesso },
      { titulo: 'Acessos que vencem nos próximos 30 dias', valor: r.vencendo },
      { titulo: 'Planos ativos', valor: r.planos_ativos },
      { titulo: 'Pedidos pendentes', valor: r.pedidos_pendentes },
    ];
  });

  constructor() {
    inject(AdminService).resumo().subscribe({ next: (r) => this.resumo.set(r), error: (e) => this.erro.set(mensagemErro(e)) });
  }
}
