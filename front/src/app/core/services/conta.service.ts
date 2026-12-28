// Area do participante
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Ficha, Usuario } from '../models/modelos';

@Injectable({ providedIn: 'root' })
export class ContaService {
  private http = inject(HttpClient);

  ver = () => this.http.get<Ficha>('/api/conta');
  atualizar = (dados: { nome: string; instituicao: string }) => this.http.patch<{ usuario: Usuario }>('/api/conta', dados);
  excluir = (senha: string) => this.http.delete<void>('/api/conta', { body: { senha } });
}
