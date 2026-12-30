// Revisao do conteudo do atlas (administrador)
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ModuloRevisao, ResumoRevisao } from '../models/modelos';

export type TipoItem = 'laminas' | 'questoes' | 'etapas';

@Injectable({ providedIn: 'root' })
export class RevisaoService {
  private http = inject(HttpClient);

  modulos = () => this.http.get<ResumoRevisao[]>('/api/revisao');
  modulo = (slug: string) => this.http.get<ModuloRevisao>(`/api/revisao/${encodeURIComponent(slug)}`);
  salvar = (tipo: TipoItem, id: number, dados: object, revisado: boolean) => this.http.put<void>(`/api/revisao/${tipo}/${id}`, { ...dados, revisado });
}
