// Pedidos: so consulta nesta etapa
import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Pedido } from '../../core/models/modelos';
import { AdminService } from '../../core/services/admin.service';
import { AvisoComponent } from '../../shared/aviso.component';
import { mensagemErro, reais } from '../../shared/formatos';

@Component({
  selector: 'app-pedidos',
  imports: [DatePipe, RouterLink, AvisoComponent],
  template: `
    <div class="conteudo">
      <h1>Pedidos</h1>
      <p class="suave">Só consulta. Pedidos novos entram quando o pagamento for integrado.</p>
      <app-aviso [erro]="erro()" />
      <div class="rolagem">
        <table>
          <thead><tr><th>Data</th><th>Participante</th><th>Plano</th><th class="numero">Valor</th><th>Situação</th></tr></thead>
          <tbody>
            @for (p of pedidos(); track p.id) {
              <tr>
                <td>{{ p.criado_em | date: 'dd/MM/yyyy' }}</td>
                <td><a [routerLink]="['/admin/participantes', p.usuario_id]">{{ p.participante }}</a></td>
                <td>{{ p.plano }}</td>
                <td class="numero">{{ reais(p.valor_centavos) }}</td>
                <td><span class="selo" [class.bom]="p.situacao === 'pago'">{{ p.situacao }}</span></td>
              </tr>
            } @empty {
              <tr><td colspan="5">Nenhum pedido.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class PedidosPage {
  reais = reais;
  pedidos = signal<Pedido[]>([]);
  erro = signal<string | null>(null);

  constructor() {
    inject(AdminService).pedidos().subscribe({ next: (p) => this.pedidos.set(p), error: (e) => this.erro.set(mensagemErro(e)) });
  }
}
