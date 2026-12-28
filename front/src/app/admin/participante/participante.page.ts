// Ficha da pessoa: dados, planos autorizados e liberacao de acesso
import { Component, OnInit, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { Acesso, Autorizacao, Ficha, Papel, Plano } from '../../core/models/modelos';
import { AdminService } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';
import { AvisoComponent } from '../../shared/aviso.component';
import { dataBr, duracao, hoje, linkConvite, mensagemErro, reais, somarDias } from '../../shared/formatos';

@Component({ selector: 'app-participante', imports: [FormsModule, RouterLink, AvisoComponent], templateUrl: './participante.page.html' })
export class ParticipantePage implements OnInit {
  private admin = inject(AdminService);
  private auth = inject(AuthService);
  private router = inject(Router);

  id = input.required({ transform: numberAttribute }); // vem da rota
  dataBr = dataBr;
  duracao = duracao;
  reais = reais;

  ficha = signal<Ficha | null>(null);
  planos = signal<Plano[]>([]);
  convite = signal<string | null>(null);
  erro = signal<string | null>(null);
  mensagem = signal<string | null>(null);
  ehVoce = computed(() => this.auth.usuario()?.id === this.ficha()?.usuario.id);
  autorizaveis = computed(() => this.planos().filter((p) => !this.ficha()?.autorizacoes.some((a) => a.plano_id === p.id)));

  dados = { nome: '', email: '', instituicao: '', papel: 'participante' as Papel };
  planoAutorizar = signal<number | null>(null);
  liberacao = signal({ plano_id: null as number | null, inicio: hoje(), fim: '' });
  editandoPrazo = signal<number | null>(null);
  novoFim = '';

  ngOnInit(): void {
    this.carregar();
    this.admin.planos().subscribe({ next: (p) => this.planos.set(p.filter((x) => x.ativo)), error: (e) => this.erro.set(mensagemErro(e)) });
  }

  carregar(): void {
    this.admin.participante(this.id()).subscribe({
      next: (f) => {
        const { nome, email, instituicao, papel } = f.usuario;
        this.dados = { nome, email, instituicao: instituicao ?? '', papel };
        this.ficha.set(f);
      },
      error: (e) => this.erro.set(mensagemErro(e)),
    });
  }

  salvar(): void {
    this.enviar(this.admin.editar(this.id(), this.dados), 'Dados salvos.');
  }

  alternarAtivo(ativo: boolean): void {
    this.enviar(this.admin.editar(this.id(), { ativo }), ativo ? 'Conta reativada.' : 'Conta desativada. A pessoa já não consegue entrar.');
  }

  gerarConvite(): void {
    this.enviar(this.admin.gerarConvite(this.id()), 'Link criado. O link anterior, se havia, deixou de valer.', (r) => this.convite.set(linkConvite(r.convite)));
  }

  copiarConvite(): void {
    navigator.clipboard.writeText(this.convite() ?? '').then(
      () => this.mensagem.set('Link copiado.'),
      () => this.erro.set('O navegador não deixou copiar. Selecione o link e copie.'),
    );
  }

  excluir(): void {
    if (!confirm('Apagar os dados pessoais e encerrar os acessos desta pessoa? Isso não pode ser desfeito.')) return;
    this.admin.excluir(this.id()).subscribe({
      next: () => this.router.navigateByUrl('/admin/participantes'),
      error: (e) => this.erro.set(mensagemErro(e)),
    });
  }

  autorizar(): void {
    this.enviar(this.admin.autorizar(this.id(), this.planoAutorizar()!), 'Plano autorizado.', () => this.planoAutorizar.set(null));
  }

  desautorizar(a: Autorizacao): void {
    this.enviar(this.admin.desautorizar(this.id(), a.id), 'Autorização retirada.');
  }

  // Escolheu o plano ou o inicio: sugere o fim pela duracao do plano (o administrador pode mudar)
  sugerirFim(): void {
    const l = this.liberacao();
    const dias = this.planos().find((p) => p.id === l.plano_id)?.duracao_dias;
    this.liberacao.set({ ...l, fim: dias && l.inicio ? somarDias(l.inicio, dias - 1) : '' });
  }

  liberar(): void {
    const { plano_id, inicio, fim } = this.liberacao();
    this.enviar(this.admin.liberar(this.id(), { plano_id: plano_id!, inicio, fim: fim || null }), 'Acesso liberado.', () =>
      this.liberacao.set({ plano_id: null, inicio: hoje(), fim: '' }),
    );
  }

  abrirPrazo(a: Acesso): void {
    this.novoFim = a.fim ?? '';
    this.editandoPrazo.set(a.id);
  }

  salvarPrazo(a: Acesso): void {
    this.enviar(this.admin.mudarPrazo(this.id(), a.id, this.novoFim || null), 'Prazo alterado.', () => this.editandoPrazo.set(null));
  }

  revogar(a: Acesso): void {
    if (!confirm(`Revogar o acesso pelo plano "${a.plano}"? O atlas fecha na hora para a pessoa.`)) return;
    this.enviar(this.admin.revogar(this.id(), a.id), 'Acesso revogado.');
  }

  private enviar<T>(chamada: Observable<T>, sucesso: string, depois?: (r: T) => void): void {
    this.erro.set(null);
    this.mensagem.set(null);
    this.convite.set(null);
    chamada.subscribe({
      next: (r) => {
        depois?.(r);
        this.mensagem.set(sucesso);
        this.carregar();
        scrollTo({ top: 0 });
      },
      error: (e) => {
        this.erro.set(mensagemErro(e));
        scrollTo({ top: 0 });
      },
    });
  }
}
