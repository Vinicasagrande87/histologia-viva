// Cadastro do participante
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { AvisoComponent } from '../shared/aviso.component';
import { mensagemErro } from '../shared/formatos';

@Component({ selector: 'app-cadastro', imports: [FormsModule, RouterLink, AvisoComponent], templateUrl: './cadastro.page.html' })
export class CadastroPage {
  private auth = inject(AuthService);
  private router = inject(Router);

  form = { nome: '', email: '', instituicao: '', senha: '' };
  erro = signal<string | null>(null);
  enviando = signal(false);

  cadastrar(): void {
    this.erro.set(null);
    this.enviando.set(true);
    this.auth.cadastrar(this.form).subscribe({
      next: () => this.router.navigateByUrl('/conta'),
      error: (e) => {
        this.enviando.set(false);
        this.erro.set(mensagemErro(e));
      },
    });
  }
}
