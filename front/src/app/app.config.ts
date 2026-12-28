// Configuracao raiz da aplicacao
import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localePt from '@angular/common/locales/pt';
import { ApplicationConfig, LOCALE_ID, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { erroInterceptor } from './core/interceptors/erro.interceptor';
import { AuthService } from './core/services/auth.service';

registerLocaleData(localePt, 'pt-BR');

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    provideRouter(routes, withComponentInputBinding()),
    // O HttpClient ja devolve o cookie XSRF-TOKEN no cabecalho X-XSRF-TOKEN sozinho
    provideHttpClient(withInterceptors([erroInterceptor])),
    provideAppInitializer(() => inject(AuthService).carregar()), // descobre quem esta logado antes de abrir a tela
  ],
};
