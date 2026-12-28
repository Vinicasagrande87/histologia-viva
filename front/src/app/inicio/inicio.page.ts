// Pagina inicial publica: apresenta a plataforma a quem ainda nao entrou
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TRECHOS } from '../atlas/nefron/trechos';
import { CampoComponent } from './campo.component';
import { CREDITOS, DISPONIVEIS, EM_PREPARACAO } from './inicio.dados';
import { MisterioComponent } from './misterio.component';
import { QuestaoAmostraComponent } from './questao.component';

@Component({ selector: 'app-inicio', imports: [RouterLink, CampoComponent, MisterioComponent, QuestaoAmostraComponent], templateUrl: './inicio.page.html', styleUrl: './inicio.page.scss' })
export class InicioPage {
  trechos = TRECHOS;
  percurso = TRECHOS.map((t) => t.d).join(' ');
  disponiveis = DISPONIVEIS;
  emPreparacao = EM_PREPARACAO;
  creditos = CREDITOS;
}
