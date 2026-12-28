// Guards: so organizam a navegacao. Quem decide a permissao de verdade e a API.
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_rota, estado) =>
  inject(AuthService).usuario() ? true : inject(Router).createUrlTree(['/entrar'], { queryParams: { voltar: estado.url } });

export const adminGuard: CanActivateFn = () => inject(AuthService).ehAdmin() || inject(Router).createUrlTree(['/conta']);

// "/" mostra a apresentacao ao visitante e leva quem ja entrou para a sua area
export const inicioGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.usuario() ? inject(Router).createUrlTree([auth.ehAdmin() ? '/admin' : '/conta']) : true;
};

export const visitanteGuard: CanActivateFn = () => (inject(AuthService).usuario() ? inject(Router).createUrlTree(['/']) : true);
