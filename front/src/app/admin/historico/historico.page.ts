// Historico de alteracoes
import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Pagina, RegistroHistorico } from '../../core/models/modelos';
import { AdminService } from '../../core/services/admin.service';
import { AvisoComponent } from '../../shared/aviso.component';
import { mensagemErro } from '../../shared/formatos';

@Component({
  selector: 'app-historico',
  imports: [DatePipe, FormsModule, AvisoComponent],
  template: `
    <div class="conteudo">
      <h1>Histórico de alterações</h1>
      <app-aviso [erro]="erro()" />
      <label>Mostrar
        <select [(ngModel)]="acao" (ngModelChange)="carregar()">
          <option value="">Tudo</option>
          <option value="acesso">Liberação de acesso</option>
          <option value="plano">Planos e autorizações</option>
          <option value="participante">Participantes</option>
          <option value="conteudo">Revisão de conteúdo</option>
          <option value="conta">Ações na própria conta</option>
        </select>
      </label>
      @if (lista(); as l) {
        <div class="rolagem">
          <table>
            <thead><tr><th>Quando</th><th>Quem fez</th><th>O que fez</th><th>Pessoa afetada</th></tr></thead>
            <tbody>
              @for (h of l.itens; track h.id) {
                <tr><td>{{ h.criado_em | date: 'dd/MM/yyyy HH:mm' }}</td><td>{{ h.autor || 'Sistema' }}</td><td>{{ h.descricao }}</td><td>{{ h.pessoa || '-' }}</td></tr>
              } @empty {
                <tr><td colspan="4">Nenhum registro.</td></tr>
              }
            </tbody>
          </table>
        </div>
        <div class="linha">
          <button type="button" class="leve pequeno" [disabled]="pagina() <= 1" (click)="carregar(pagina() - 1)">Anterior</button>
          <span>Página {{ pagina() }} de {{ l.paginas }}</span>
          <button type="button" class="leve pequeno" [disabled]="pagina() >= l.paginas" (click)="carregar(pagina() + 1)">Próxima</button>
        </div>
      }
    </div>
  `,
})
export class HistoricoPage {
  private admin = inject(AdminService);

  acao = '';
  pagina = signal(1);
  lista = signal<Pagina<RegistroHistorico> | null>(null);
  erro = signal<string | null>(null);

  constructor() {
    this.carregar();
  }

  carregar(pagina = 1): void {
    this.pagina.set(pagina);
    this.admin.historico(this.acao, pagina).subscribe({ next: (l) => this.lista.set(l), error: (e) => this.erro.set(mensagemErro(e)) });
  }
}
