// Pergunta antes de sair com alteracoes sem salvar. Fica separado para nao carregar a tela junto com as rotas.
import { CanDeactivateFn } from '@angular/router';

export const sairSemSalvar: CanDeactivateFn<{ podeSair(): boolean }> = (pagina) => pagina.podeSair();
