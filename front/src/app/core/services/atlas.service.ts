// Conteudo do atlas
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Correcao, Modulo, OrgaoResumo, Questao } from '../models/modelos';

@Injectable({ providedIn: 'root' })
export class AtlasService {
  private http = inject(HttpClient);

  orgaos = () => this.http.get<{ orgaos: OrgaoResumo[] }>('/api/atlas');
  modulo = (slug: string) => this.http.get<Modulo>(`/api/atlas/${encodeURIComponent(slug)}`);
  questoes = (slug: string) => this.http.get<Questao[]>(`/api/atlas/${encodeURIComponent(slug)}/questoes`);
  responder = (questaoId: number, regiao_id: number) => this.http.post<Correcao>(`/api/atlas/questoes/${questaoId}/resposta`, { regiao_id });
}

export const urlImagem = (laminaId: number): string => `/api/atlas/laminas/${laminaId}/imagem`;
