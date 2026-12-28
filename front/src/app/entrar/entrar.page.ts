// Login
import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { AvisoComponent } from '../shared/aviso.component';
import { mensagemErro } from '../shared/formatos';

@Component({ selector: 'app-entrar', imports: [FormsModule, RouterLink, AvisoComponent], templateUrl: './entrar.page.html' })
export class EntrarPage {
  private auth = inject(AuthService);
  private router = inject(Router);

  voltar = input<string>(); // vem de ?voltar=
  email = '';
  senha = '';
  erro = signal<string | null>(null);
  enviando = signal(false);

  entrar(): void {
    this.erro.set(null);
    this.enviando.set(true);
    this.auth.entrar(this.email, this.senha).subscribe({
      next: () => this.router.navigateByUrl(this.voltar()?.startsWith('/') ? this.voltar()! : '/'),
      error: (e) => {
        this.enviando.set(false);
        this.erro.set(mensagemErro(e));
      },
    });
  }
}
