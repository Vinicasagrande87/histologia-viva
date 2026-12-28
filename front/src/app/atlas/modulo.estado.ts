// Modulo aberto (rim, figado...), carregado uma vez pela casca e lido pelas paginas dela
import { Injectable, signal } from '@angular/core';
import { Modulo } from '../core/models/modelos';

@Injectable()
export class ModuloEstado {
  modulo = signal<Modulo | null>(null);
}
