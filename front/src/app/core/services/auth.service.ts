// Sessao do usuario. O token fica num cookie httpOnly: aqui so guardamos quem esta logado.
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { NovaPessoa, Usuario } from '../models/modelos';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private usuarioSignal = signal<Usuario | null>(null);

  usuario = this.usuarioSignal.asReadonly();
  ehAdmin = computed(() => this.usuarioSignal()?.papel === 'administrador');

  carregar(): Observable<Usuario | null> {
    return this.http.get<{ usuario: Usuario | null }>('/api/auth/eu').pipe(
      map((r) => r.usuario),
      catchError(() => of(null)), // API fora do ar: abre a tela de entrada
      tap((u) => this.usuarioSignal.set(u)),
    );
  }

  entrar(email: string, senha: string): Observable<Usuario> {
    return this.abrir('/api/auth/login', { email, senha });
  }

  cadastrar(dados: NovaPessoa & { senha: string }): Observable<Usuario> {
    return this.abrir('/api/auth/cadastro', dados);
  }

  aceitarConvite(token: string, senha: string): Observable<Usuario> {
    return this.abrir('/api/auth/convite', { token, senha });
  }

  sair(): Observable<void> {
    return this.http.post<void>('/api/auth/sair', {}).pipe(tap(() => this.definir(null)));
  }

  trocarSenha(senha_atual: string, nova_senha: string): Observable<void> {
    return this.http.patch<void>('/api/auth/senha', { senha_atual, nova_senha });
  }

  definir(usuario: Usuario | null): void {
    this.usuarioSignal.set(usuario);
  }

  private abrir(rota: string, corpo: object): Observable<Usuario> {
    return this.http.post<{ usuario: Usuario }>(rota, corpo).pipe(
      map((r) => r.usuario),
      tap((u) => this.definir(u)),
    );
  }
}
