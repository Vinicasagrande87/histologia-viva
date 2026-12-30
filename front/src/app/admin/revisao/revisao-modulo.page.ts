// Revisao de um modulo: lista de itens de um lado, item aberto do outro
import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { EMPTY, catchError, switchMap } from 'rxjs';
import { ModuloRevisao } from '../../core/models/modelos';
import { RevisaoService, TipoItem } from '../../core/services/revisao.service';
import { AvisoComponent } from '../../shared/aviso.component';
import { mensagemErro } from '../../shared/formatos';
import { EditorEtapaComponent } from './editor-etapa.component';
import { EditorLaminaComponent } from './editor-lamina.component';
import { EditorQuestaoComponent } from './editor-questao.component';

interface Item {
  tipo: TipoItem;
  id: number;
  titulo: string;
  revisado: boolean;
}

// O que cada editor precisa oferecer para a pagina salvar por ele
export interface Editor {
  dados(): object;
  mudou(): boolean;
}

const PERGUNTA = 'Há alterações que não foram salvas. Sair mesmo assim?';

@Component({
  selector: 'app-revisao-modulo',
  imports: [RouterLink, AvisoComponent, EditorEtapaComponent, EditorLaminaComponent, EditorQuestaoComponent],
  host: { '(window:beforeunload)': 'aoFechar($event)' },
  templateUrl: './revisao-modulo.page.html',
  styleUrl: './revisao-modulo.page.scss',
})
export class RevisaoModuloPage {
  private api = inject(RevisaoService);

  orgao = input.required<string>(); // vem da rota
  modulo = signal<ModuloRevisao | null>(null);
  aberto = signal<{ tipo: TipoItem; id: number } | null>(null);
  salvando = signal(false);
  erro = signal<string | null>(null);
  mensagem = signal<string | null>(null);
  private editor = viewChild<Editor>('editor');

  grupos = computed(() => {
    const m = this.modulo();
    if (!m) return [];
    const itens = <T extends { id: number; revisado: boolean }>(tipo: TipoItem, lista: T[], titulo: (i: T) => string): Item[] =>
      lista.map((i) => ({ tipo, id: i.id, revisado: i.revisado, titulo: titulo(i) }));
    return [
      { titulo: 'Lâminas', itens: itens('laminas', m.laminas.filter((l) => l.grupo === 'lamina'), (l) => l.titulo) },
      { titulo: 'Ultraestrutura', itens: itens('laminas', m.laminas.filter((l) => l.grupo === 'ultraestrutura'), (l) => l.titulo + (l.alterada_de ? ' (alterada)' : '')) },
      { titulo: 'Questões', itens: itens('questoes', m.questoes, (q) => q.enunciado) },
      { titulo: 'Néfron vivo', itens: itens('etapas', m.etapas, (e) => e.nome) },
    ].filter((g) => g.itens.length);
  });
  itens = computed(() => this.grupos().flatMap((g) => g.itens));
  aprovados = computed(() => this.itens().filter((i) => i.revisado).length);
  atual = computed(() => this.itens().find((i) => this.ehAberto(i)));

  lamina = computed(() => this.modulo()?.laminas.find((l) => this.aberto()?.tipo === 'laminas' && l.id === this.aberto()!.id));
  questao = computed(() => this.modulo()?.questoes.find((q) => this.aberto()?.tipo === 'questoes' && q.id === this.aberto()!.id));
  etapa = computed(() => this.modulo()?.etapas.find((e) => this.aberto()?.tipo === 'etapas' && e.id === this.aberto()!.id));
  laminaDaQuestao = computed(() => this.modulo()?.laminas.find((l) => l.id === this.questao()?.lamina_id));

  constructor() {
    toObservable(this.orgao)
      .pipe(switchMap((slug) => this.api.modulo(slug).pipe(catchError((e) => { this.erro.set(mensagemErro(e)); return EMPTY; }))), takeUntilDestroyed())
      .subscribe((m) => {
        this.modulo.set(m);
        this.aberto.set(this.itens().find((i) => !i.revisado) ?? this.itens()[0] ?? null);
      });
  }

  ehAberto = (i: Item) => i.tipo === this.aberto()?.tipo && i.id === this.aberto()?.id;

  podeSair = () => !this.editor()?.mudou() || confirm(PERGUNTA);

  aoFechar(e: Event): void {
    if (this.editor()?.mudou()) e.preventDefault(); // o navegador mostra a propria pergunta
  }

  abrir(i: Item): void {
    if (this.ehAberto(i) || !this.podeSair()) return;
    this.erro.set(null);
    this.mensagem.set(null);
    this.aberto.set(i);
  }

  salvar(revisado: boolean): void {
    const item = this.atual();
    const editor = this.editor();
    if (!item || !editor || this.salvando()) return;
    this.erro.set(null);
    this.mensagem.set(null);
    this.salvando.set(true);
    this.api
      .salvar(item.tipo, item.id, editor.dados(), revisado)
      .pipe(switchMap(() => this.api.modulo(this.orgao())))
      .subscribe({
        next: (m) => {
          this.modulo.set(m);
          this.salvando.set(false);
          const proximo = revisado ? this.proximoPendente(item) : undefined;
          if (proximo) this.aberto.set(proximo);
          this.mensagem.set(!revisado ? 'Alterações salvas. O item continua pendente.' : proximo ? `"${item.titulo}" aprovado. Este é o próximo.` : 'Aprovado. Não há mais itens pendentes neste módulo.');
          scrollTo({ top: 0 });
        },
        error: (e) => {
          this.salvando.set(false);
          this.erro.set(mensagemErro(e));
          scrollTo({ top: 0 });
        },
      });
  }

  // O proximo da lista; depois do ultimo, volta ao comeco
  private proximoPendente(item: Item): Item | undefined {
    const lista = this.itens();
    const i = lista.findIndex((x) => x.tipo === item.tipo && x.id === item.id);
    return [...lista.slice(i + 1), ...lista.slice(0, i)].find((x) => !x.revisado);
  }
}
