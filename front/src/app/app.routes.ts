// Rotas. Cada pagina e baixada so quando aberta.
import { Routes } from '@angular/router';
import { sairSemSalvar } from './admin/revisao/sair.guard';
import { adminGuard, authGuard, inicioGuard, visitanteGuard } from './core/guards/guards';

export const routes: Routes = [
  { path: '', pathMatch: 'full', title: 'Histologia Viva | Laboratório virtual de histologia', canActivate: [inicioGuard], loadComponent: () => import('./inicio/inicio.page').then((m) => m.InicioPage) },
  { path: 'entrar', title: 'Entrar | Histologia Viva', canActivate: [visitanteGuard], loadComponent: () => import('./entrar/entrar.page').then((m) => m.EntrarPage) },
  { path: 'cadastro', title: 'Cadastro | Histologia Viva', canActivate: [visitanteGuard], loadComponent: () => import('./cadastro/cadastro.page').then((m) => m.CadastroPage) },
  { path: 'convite/:token', title: 'Criar senha | Histologia Viva', loadComponent: () => import('./convite/convite.page').then((m) => m.ConvitePage) },
  { path: 'conta', title: 'Minha conta | Histologia Viva', canActivate: [authGuard], loadComponent: () => import('./conta/conta.page').then((m) => m.ContaPage) },
  { path: 'atlas', title: 'Atlas | Histologia Viva', canActivate: [authGuard], loadComponent: () => import('./atlas/atlas.page').then((m) => m.AtlasPage) },
  {
    path: 'atlas/:orgao',
    title: 'Atlas | Histologia Viva',
    canActivate: [authGuard],
    loadComponent: () => import('./atlas/modulo-shell.page').then((m) => m.ModuloShellPage),
    children: [
      { path: '', data: { grupo: 'lamina' }, loadComponent: () => import('./atlas/laminas/laminas.page').then((m) => m.LaminasPage) },
      { path: 'ultraestrutura', data: { grupo: 'ultraestrutura' }, loadComponent: () => import('./atlas/laminas/laminas.page').then((m) => m.LaminasPage) },
      { path: 'nefron', loadComponent: () => import('./atlas/nefron/nefron.page').then((m) => m.NefronPage) },
      { path: 'pratica', loadComponent: () => import('./atlas/pratica/pratica.page').then((m) => m.PraticaPage) },
    ],
  },
  {
    path: 'admin',
    title: 'Administração | Histologia Viva',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./admin/admin-shell.page').then((m) => m.AdminShellPage),
    children: [
      { path: '', loadComponent: () => import('./admin/painel/painel.page').then((m) => m.PainelPage) },
      { path: 'revisao', loadComponent: () => import('./admin/revisao/revisao.page').then((m) => m.RevisaoPage) },
      { path: 'revisao/:orgao', canDeactivate: [sairSemSalvar], loadComponent: () => import('./admin/revisao/revisao-modulo.page').then((m) => m.RevisaoModuloPage) },
      { path: 'participantes', loadComponent: () => import('./admin/participantes/participantes.page').then((m) => m.ParticipantesPage) },
      { path: 'participantes/:id', loadComponent: () => import('./admin/participante/participante.page').then((m) => m.ParticipantePage) },
      { path: 'planos', loadComponent: () => import('./admin/planos/planos.page').then((m) => m.PlanosPage) },
      { path: 'pedidos', loadComponent: () => import('./admin/pedidos/pedidos.page').then((m) => m.PedidosPage) },
      { path: 'pagamentos', loadComponent: () => import('./admin/pagamentos/pagamentos.page').then((m) => m.PagamentosPage) },
      { path: 'historico', loadComponent: () => import('./admin/historico/historico.page').then((m) => m.HistoricoPage) },
    ],
  },
  { path: '**', redirectTo: '' },
];
