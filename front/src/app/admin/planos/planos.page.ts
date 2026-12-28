// Planos: criar, editar, ativar e desativar
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Plano } from '../../core/models/modelos';
import { AdminService } from '../../core/services/admin.service';
import { AvisoComponent } from '../../shared/aviso.component';
import { duracao, lerReais, mensagemErro, reais } from '../../shared/formatos';

const VAZIO = { id: null as number | null, nome: '', descricao: '', preco: '', dias: null as number | null };

@Component({ selector: 'app-planos', imports: [FormsModule, AvisoComponent], templateUrl: './planos.page.html' })
export class PlanosPage {
  private admin = inject(AdminService);

  reais = reais;
  duracao = duracao;
  planos = signal<Plano[]>([]);
  form = signal({ ...VAZIO });
  erro = signal<string | null>(null);
  mensagem = signal<string | null>(null);

  constructor() {
    this.carregar();
  }

  carregar(): void {
    this.admin.planos().subscribe({ next: (p) => this.planos.set(p), error: (e) => this.erro.set(mensagemErro(e)) });
  }

  editar(p: Plano): void {
    this.form.set({ id: p.id, nome: p.nome, descricao: p.descricao ?? '', preco: (p.preco_centavos / 100).toFixed(2).replace('.', ','), dias: p.duracao_dias });
    scrollTo({ top: 0 });
  }

  limpar(): void {
    this.form.set({ ...VAZIO });
  }

  salvar(): void {
    this.erro.set(null);
    this.mensagem.set(null);
    const { id, nome, descricao, preco, dias } = this.form();
    const preco_centavos = lerReais(preco);
    if (preco_centavos === null) {
      this.erro.set('Escreva o preço como 39,90.');
      return;
    }
    const dados = { nome, descricao, preco_centavos, duracao_dias: dias };
    (id ? this.admin.editarPlano(id, dados) : this.admin.criarPlano(dados)).subscribe({
      next: () => {
        this.limpar();
        this.mensagem.set(id ? 'Plano atualizado.' : 'Plano criado.');
        this.carregar();
      },
      error: (e) => this.erro.set(mensagemErro(e)),
    });
  }

  alternar(p: Plano): void {
    this.erro.set(null);
    this.admin.editarPlano(p.id, { ativo: !p.ativo }).subscribe({
      next: () => {
        this.mensagem.set(p.ativo ? 'Plano desativado. Quem já tem acesso por ele continua com acesso.' : 'Plano ativado.');
        this.carregar();
      },
      error: (e) => this.erro.set(mensagemErro(e)),
    });
  }
}
