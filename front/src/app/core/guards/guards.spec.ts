import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router, provideRouter } from '@angular/router';
import { Papel, Usuario } from '../models/modelos';
import { AuthService } from '../services/auth.service';
import { adminGuard, authGuard, inicioGuard } from './guards';

@Component({ template: '' })
class Vazia {}

describe('guards', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([
          { path: '', pathMatch: 'full', canActivate: [inicioGuard], component: Vazia },
          { path: 'entrar', component: Vazia },
          { path: 'conta', canActivate: [authGuard], component: Vazia },
          { path: 'admin', canActivate: [authGuard, adminGuard], component: Vazia },
        ]),
      ],
    }),
  );

  const abrir = async (url: string, papel?: Papel) => {
    TestBed.inject(AuthService).definir(papel ? ({ papel } as Usuario) : null);
    await TestBed.inject(Router).navigateByUrl(url);
    return TestBed.inject(Router).url;
  };

  it('visitante vai para a entrada e guarda a página pedida', async () => {
    expect(await abrir('/admin')).toBe('/entrar?voltar=%2Fadmin');
  });
  it('visitante vê a página inicial', async () => {
    expect(await abrir('/')).toBe('/');
  });
  it('participante não abre a administração', async () => {
    expect(await abrir('/admin', 'participante')).toBe('/conta');
  });
  it('o endereço inicial leva cada um para a sua área', async () => {
    expect(await abrir('/', 'administrador')).toBe('/admin');
    expect(await abrir('/', 'participante')).toBe('/conta');
  });
});
