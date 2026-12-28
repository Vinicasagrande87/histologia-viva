// Chamadas do painel do administrador
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Ficha, NovaPessoa, Pagina, ParticipanteLista, Pedido, Plano, Precadastro, RegistroHistorico, ResultadoLote, Resumo, Usuario } from '../models/modelos';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);

  resumo = () => this.http.get<Resumo>('/api/painel');
  pedidos = () => this.http.get<Pedido[]>('/api/pedidos');
  historico = (acao: string, pagina: number) => this.http.get<Pagina<RegistroHistorico>>('/api/historico', { params: { acao, pagina } });

  planos = () => this.http.get<Plano[]>('/api/planos');
  criarPlano = (dados: Partial<Plano>) => this.http.post<Plano>('/api/planos', dados);
  editarPlano = (id: number, dados: Partial<Plano>) => this.http.patch<Plano>(`/api/planos/${id}`, dados);

  participantes = (busca: string, acesso: string, pagina: number) =>
    this.http.get<Pagina<ParticipanteLista>>('/api/participantes', { params: { busca, acesso, pagina } });
  participante = (id: number) => this.http.get<Ficha>(`/api/participantes/${id}`);
  precadastrar = (dados: NovaPessoa & { plano_id: number | null }) => this.http.post<Precadastro>('/api/participantes', dados);
  precadastrarLote = (pessoas: NovaPessoa[], plano_id: number | null) =>
    this.http.post<{ resultados: ResultadoLote[] }>('/api/participantes/lote', { pessoas, plano_id });
  editar = (id: number, dados: Partial<Usuario>) => this.http.patch<{ usuario: Usuario }>(`/api/participantes/${id}`, dados);
  excluir = (id: number) => this.http.delete<void>(`/api/participantes/${id}`);
  gerarConvite = (id: number) => this.http.post<{ convite: string }>(`/api/participantes/${id}/convite`, {});

  autorizar = (id: number, plano_id: number) => this.http.post(`/api/participantes/${id}/autorizacoes`, { plano_id });
  desautorizar = (id: number, autorizacaoId: number) => this.http.delete(`/api/participantes/${id}/autorizacoes/${autorizacaoId}`);
  liberar = (id: number, dados: { plano_id: number; inicio: string; fim: string | null }) => this.http.post(`/api/participantes/${id}/acessos`, dados);
  mudarPrazo = (id: number, acessoId: number, fim: string | null) => this.http.patch(`/api/participantes/${id}/acessos/${acessoId}`, { fim });
  revogar = (id: number, acessoId: number) => this.http.delete(`/api/participantes/${id}/acessos/${acessoId}`);
}
