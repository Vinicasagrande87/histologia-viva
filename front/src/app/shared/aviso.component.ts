// Mensagem de sucesso ou erro, anunciada tambem por leitores de tela
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-aviso',
  template: `
    <div role="alert">@if (erro()) {<p class="erro">{{ erro() }}</p>}</div>
    <div role="status">@if (mensagem()) {<p class="sucesso">{{ mensagem() }}</p>}</div>
  `,
  styles: `
    p { padding: .7rem 1rem; border-radius: 6px; }
    .erro { background: var(--erro-fundo); color: var(--erro); }
    .sucesso { background: var(--verde-fundo); color: var(--verde); }
  `,
})
export class AvisoComponent {
  erro = input<string | null>(null);
  mensagem = input<string | null>(null);
}
