// Lista de participantes e pre-cadastro (individual ou em lote)
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NovaPessoa, Pagina, ParticipanteLista, Plano, ResultadoLote } from '../../core/models/modelos';
import { AdminService } from '../../core/services/admin.service';
import { AvisoComponent } from '../../shared/aviso.component';
import { lerPessoas, linkConvite, mensagemErro } from '../../shared/formatos';

@Component({ selector: 'app-participantes', imports: [FormsModule, RouterLink, AvisoComponent], templateUrl: './participantes.page.html' })
export class ParticipantesPage {
  private admin = inject(AdminService);

  lista = signal<Pagina<ParticipanteLista> | null>(null);
  planos = signal<Plano[]>([]);
  resultados = signal<ResultadoLote[]>([]);
  erro = signal<string | null>(null);
  mensagem = signal<string | null>(null);
  enviando = signal(false);
  modo = signal<'fechado' | 'individual' | 'lote'>('fechado');

  busca = '';
  acesso = '';
  pagina = signal(1);

  form = signal<NovaPessoa>({ nome: '', email: '', instituicao: '' });
  textoLote = signal('');
  planoId: number | null = null;

  constructor() {
    this.carregar();
    this.admin.planos().subscribe({ next: (p) => this.planos.set(p.filter((x) => x.ativo)), error: (e) => this.erro.set(mensagemErro(e)) });
  }

  carregar(pagina = 1): void {
    this.pagina.set(pagina);
    this.admin.participantes(this.busca, this.acesso, pagina).subscribe({ next: (l) => this.lista.set(l), error: (e) => this.erro.set(mensagemErro(e)) });
  }

  criar(): void {
    this.iniciar();
    this.admin.precadastrar({ ...this.form(), plano_id: this.planoId }).subscribe({
      next: (r) => {
        this.form.set({ nome: '', email: '', instituicao: '' });
        this.concluir([r]);
      },
      error: (e) => this.falhar(e),
    });
  }

  criarLote(): void {
    this.iniciar();
    this.admin.precadastrarLote(lerPessoas(this.textoLote()), this.planoId).subscribe({
      next: ({ resultados }) => {
        if (resultados.every((r) => 'convite' in r)) this.textoLote.set('');
        this.concluir(resultados);
      },
      error: (e) => this.falhar(e),
    });
  }

  // Texto pronto para colar: uma linha "e-mail  link" por pessoa
  copiarLinks(): void {
    const texto = this.resultados().flatMap((r) => ('convite' in r ? [`${r.usuario.email}\t${linkConvite(r.convite)}`] : [])).join('\n');
    navigator.clipboard.writeText(texto).then(
      () => this.mensagem.set('Links copiados.'),
      () => this.erro.set('O navegador não deixou copiar. Selecione os links na tabela.'),
    );
  }

  link = (r: ResultadoLote): string | null => ('convite' in r ? linkConvite(r.convite) : null);
  emailDe = (r: ResultadoLote): string => ('convite' in r ? r.usuario.email : r.email || '(sem e-mail)');
  erroDe = (r: ResultadoLote): string => ('erro' in r ? r.erro : '');

  private iniciar(): void {
    this.erro.set(null);
    this.mensagem.set(null);
    this.resultados.set([]);
    this.enviando.set(true);
  }

  private concluir(resultados: ResultadoLote[]): void {
    const criados = resultados.filter((r) => 'convite' in r).length;
    this.resultados.set(resultados);
    this.enviando.set(false);
    if (criados) this.mensagem.set(`${criados === 1 ? '1 pessoa pré-cadastrada' : `${criados} pessoas pré-cadastradas`}. Envie o link de convite para cada uma criar a senha.`);
    if (criados < resultados.length) this.erro.set(`${resultados.length - criados} de ${resultados.length} linhas não foram cadastradas. Veja o motivo abaixo.`);
    this.carregar();
  }

  private falhar(e: unknown): void {
    this.enviando.set(false);
    this.erro.set(mensagemErro(e));
  }
}
