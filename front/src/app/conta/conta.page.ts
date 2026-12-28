// Conta do participante: acesso, planos autorizados, pedidos e dados pessoais
import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { Ficha } from '../core/models/modelos';
import { AuthService } from '../core/services/auth.service';
import { ContaService } from '../core/services/conta.service';
import { AvisoComponent } from '../shared/aviso.component';
import { dataBr, duracao, mensagemErro, reais } from '../shared/formatos';
import { TopoComponent } from '../shared/topo.component';

@Component({ selector: 'app-conta', imports: [DatePipe, FormsModule, RouterLink, AvisoComponent, TopoComponent], templateUrl: './conta.page.html' })
export class ContaPage {
  private conta = inject(ContaService);
  private auth = inject(AuthService);
  private router = inject(Router);

  dataBr = dataBr;
  duracao = duracao;
  reais = reais;

  ficha = signal<Ficha | null>(null);
  vigentes = computed(() => this.ficha()?.acessos.filter((a) => a.situacao === 'vigente') ?? []);
  erro = signal<string | null>(null);
  mensagem = signal<string | null>(null);

  dados = { nome: '', instituicao: '' };
  senhas = signal({ atual: '', nova: '' });
  senhaExcluir = '';

  constructor() {
    this.conta.ver().subscribe({
      next: (f) => {
        this.dados = { nome: f.usuario.nome, instituicao: f.usuario.instituicao ?? '' };
        this.ficha.set(f);
      },
      error: (e) => this.erro.set(mensagemErro(e)),
    });
  }

  salvarDados(): void {
    this.enviar(this.conta.atualizar(this.dados), 'Dados salvos.', (r) => this.auth.definir(r.usuario));
  }

  trocarSenha(): void {
    const { atual, nova } = this.senhas();
    this.enviar(this.auth.trocarSenha(atual, nova), 'Senha alterada. As outras sessões foram encerradas.', () => this.senhas.set({ atual: '', nova: '' }));
  }

  excluir(): void {
    if (!confirm('Excluir a conta apaga seus dados pessoais e encerra seu acesso. Isso não pode ser desfeito. Continuar?')) return;
    this.enviar(this.conta.excluir(this.senhaExcluir), 'Conta excluída.', () => {
      this.auth.definir(null);
      this.router.navigateByUrl('/entrar');
    });
  }

  private enviar<T>(chamada: Observable<T>, sucesso: string, depois: (r: T) => void): void {
    this.erro.set(null);
    this.mensagem.set(null);
    chamada.subscribe({
      next: (r) => {
        depois(r);
        this.mensagem.set(sucesso);
        scrollTo({ top: 0 });
      },
      error: (e) => {
        this.erro.set(mensagemErro(e));
        scrollTo({ top: 0 });
      },
    });
  }
}
