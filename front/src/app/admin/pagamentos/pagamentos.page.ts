// Integracao de pagamentos: entra na etapa 4, depois de definido o servico
import { Component } from '@angular/core';

@Component({
  selector: 'app-pagamentos',
  template: `
    <div class="conteudo">
      <h1>Integração de pagamentos</h1>
      <section class="cartao">
        <p><span class="selo">Ainda não configurada</span></p>
        <p>Nenhuma cobrança é feita pela plataforma. Enquanto isso, libere o acesso na ficha de cada participante.</p>
      </section>
    </div>
  `,
})
export class PagamentosPage {}
