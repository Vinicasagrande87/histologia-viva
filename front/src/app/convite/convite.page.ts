// Link enviado pelo administrador: a pessoa cria ou redefine a senha
import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { AvisoComponent } from '../shared/aviso.component';
import { mensagemErro } from '../shared/formatos';

@Component({
  selector: 'app-convite',
  imports: [FormsModule, AvisoComponent],
  template: `
    <main class="conteudo estreito">
      <div>
        <h1>Crie sua senha</h1>
        <p class="suave">Este link vale uma única vez.</p>
      </div>
      <form class="cartao" (ngSubmit)="salvar()">
        <app-aviso [erro]="erro()" />
        <label>Nova senha (mínimo de 8 caracteres)
          <input name="senha" type="password" autocomplete="new-password" maxlength="200" required [(ngModel)]="senha" />
        </label>
        <button [disabled]="enviando() || senha.length < 8">Salvar e entrar</button>
      </form>
    </main>
  `,
})
export class ConvitePage {
  private auth = inject(AuthService);
  private router = inject(Router);

  token = input.required<string>();
  senha = '';
  erro = signal<string | null>(null);
  enviando = signal(false);

  salvar(): void {
    this.erro.set(null);
    this.enviando.set(true);
    this.auth.aceitarConvite(this.token(), this.senha).subscribe({
      next: () => this.router.navigateByUrl('/', { replaceUrl: true }),
      error: (e) => {
        this.enviando.set(false);
        this.erro.set(mensagemErro(e));
      },
    });
  }
}
