// Texto de uma etapa do Nefron vivo
import { Component, input, linkedSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EtapaRevisao } from '../../core/models/modelos';

@Component({
  selector: 'app-editor-etapa',
  imports: [FormsModule],
  template: `
    <label>Nome da etapa <input name="nome" maxlength="200" [(ngModel)]="form().nome" /></label>
    <label>Texto <textarea name="texto" maxlength="2000" [(ngModel)]="form().texto"></textarea></label>
  `,
  styles: ':host { display: grid; gap: 1rem; }',
})
export class EditorEtapaComponent {
  etapa = input.required<EtapaRevisao>();
  form = linkedSignal(() => ({ nome: this.etapa().nome, texto: this.etapa().texto }));

  dados = () => this.form();
  mudou = () => this.form().nome !== this.etapa().nome || this.form().texto !== this.etapa().texto;
}
