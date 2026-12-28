// Sessao vencida no meio do uso: limpa o usuario e volta para a entrada
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const erroInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return proximo(requisicao).pipe(
    catchError((erro) => {
      if (erro.status === 401 && auth.usuario()) {
        auth.definir(null);
        router.navigate(['/entrar'], { queryParams: { voltar: router.url } });
      }
      return throwError(() => erro);
    }),
  );
};
