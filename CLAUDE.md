# Histologia Viva

Laboratório virtual de histologia humana, criado pelo Dr. Bruno S. Adami.
Este projeto refaz a plataforma atual (JavaScript puro) em Angular, com backend próprio.
Todo texto de interface é em português do Brasil.

## Situação do material original

- O código original será fornecido pelo Bruno e ficará em `referencia/` (somente leitura, fora do Git).
- Enquanto `referencia/` estiver vazia, use dados e imagens de exemplo.
- Não extraia código, imagens ou textos do site publicado. O material vem do Bruno.
- Quando o código chegar, ele prevalece sobre este documento. Aponte as diferenças antes de alterar algo.

## Tecnologias

| Parte | Escolha |
|---|---|
| Interface | Angular (versão estável atual), TypeScript strict, componentes standalone, signals |
| Backend | Node com Express 5 (JavaScript, CommonJS), API REST em `/api`, organizado em routes, controllers, services e middlewares |
| Banco | Knex com migrations e seeds; SQLite no desenvolvimento e nos testes, PostgreSQL em produção (`back/knexfile.js`) |
| Sessão | JWT em cookie httpOnly |
| Testes | Jest e Supertest no backend; Vitest no Angular; Playwright nos fluxos principais |

Decidido em 28/12/2026: seguir o molde dos outros projetos do Vinicius (`esporte-ulbra`), no lugar de NestJS, Prisma e Docker.

Hospedagem de demonstração, decidida em 28/12/2026: Vercel (interface e API) e Supabase (PostgreSQL). O domínio definitivo segue em aberto.

Estrutura:

```
back/         API Express (knexfile, migrations, seeds, src, tests)
front/        Angular
e2e/          testes no navegador
api/          entrada da API na Vercel
referencia/   código original (no .gitignore)
```

## O que existe na plataforma atual

Observado pela interface, sem acesso ao servidor.

### Endereços
- `/` área de acesso: cadastro, planos autorizados e pagamentos do participante
- `/` para administradores: Gestão de acessos
- `/atlas/` atlas; hoje todos os módulos ficam numa só página
- `/atlas/acervo.html` acervo complementar, filtrado por órgão (`?organ=liver`)
- `/editorial/` área editorial (conteúdo não observado; confirmar com o Bruno)

### Regras de acesso
- O cadastro (nome, e-mail, instituição opcional) NÃO concede acesso.
- Só o administrador autoriza um plano para o participante.
- O participante só pode contratar planos autorizados para ele.

### Painel do administrador
Pré-cadastro e liberação, participantes, criar e editar planos, planos cadastrados,
gerenciar acesso, pedidos, integração de pagamentos e histórico de alterações.

### API atual (referência de nomes)
`/api/me`, `/api/register`, `/api/checkout`, `/api/verify`, `/api/admin`,
`/api/admin/member`, `/api/admin/bulk`, `/api/admin/grant`, `/api/admin/plan`

### Módulos do atlas
Rim, fígado, estômago, intestino delgado, intestino grosso, pâncreas,
vesícula e vias biliares, esôfago, glândulas salivares, cavidade oral e língua,
tecidos dentários, vias aéreas e pulmão, coração e vasos,
sangue, medula óssea e órgãos linfoides.

Em preparação: sistema nervoso e tecidos básicos.

Áreas extras do rim:
- Néfron vivo: 6 etapas (corpúsculo, proximal, ramo fino descendente, ramo espesso
  ascendente, distal, coletor), com animação, velocidade e opção de vasopressina
- Ultraestrutura: 6 preparações, comparação normal/alterada e vídeo com cortes e 3D
- Prática: 9 questões de identificação na lâmina

### Visualizador de lâminas
Zoom por botões e roda, arrastar para mover, enquadrar, contornos clicáveis que podem
ser ocultados, lista de estruturas ligada à imagem, painel de fonte e licença.

## Decisões de arquitetura

- Um único componente de visualizador, reutilizado por todos os órgãos.
- Órgãos, preparações, regiões, textos e questões são dados no banco, não código por órgão.
- Rotas reais no Angular: `/entrar`, `/conta`, `/admin/...`, `/editorial/...`,
  `/atlas`, `/atlas/:orgao`, `/atlas/:orgao/pratica`, `/acervo`.
- Carregamento sob demanda por área.
- Contornos em coordenadas relativas à imagem, para funcionar em qualquer tamanho.
- Interface responsiva e utilizável por teclado.

Tabelas da etapa 1: usuarios, convites, planos, autorizacoes_plano, acessos, pedidos, historico, tentativas_acesso.
Tabelas do atlas (etapa 2): orgaos, fontes, laminas, regioes, questoes, etapas_nefron.
Imagens em `back/conteudo/` (fora do Git), entregues só pela API a quem tem acesso vigente.
Rim (28/12/2026): o Bruno não tem o código nem os arquivos do site atual. Com o ok do Vinicius, o módulo usa imagens de
acervos abertos e textos próprios (`back/acervo-aberto/rim/`), marcados com `revisado = false` até o Bruno conferir.
Revisão: o administrador corrige textos, contornos, questões e etapas e aprova cada item em `/admin/revisao`. Ainda não envia imagens novas.
Pendente na etapa 2: revisão do Bruno, versões alteradas das outras 5 preparações de ultraestrutura, vídeo da
ultraestrutura com cortes e 3D, e validação do efeito da vasopressina no Néfron vivo.

## Segurança

- Toda permissão é verificada no servidor. Guards do Angular são só para navegação.
- Papéis: participante, editor, administrador.
- Imagens e conteúdo pagos só são entregues a quem tem acesso vigente.
- Sessão em cookie httpOnly, secure e sameSite, com proteção CSRF.
- Senhas com Argon2id; limite de tentativas no login e no cadastro.
- Confirmação de pagamento vem de webhook com assinatura validada, nunca do navegador.
- Toda ação administrativa gera registro na tabela `historico`.
- Segredos só em `.env`, fora do Git. Mantenha um `.env.example` sem valores reais.
- Dados pessoais seguem a LGPD: coletar o mínimo e permitir exclusão.

## Conteúdo científico

- Preserve fonte, autor, coloração, resolução, DOI e licença de cada imagem.
- Licenças variam (CC BY, CC BY-SA e outras). Não publique imagem sem licença registrada.
- Não invente nem reescreva conteúdo histológico. Mudanças passam pelo Bruno.
- Mantenha os avisos de que contornos e simulações são aproximações didáticas.

## Etapas

1. Base do projeto, login, cadastro, planos, liberação de acesso e painel do administrador
2. Visualizador e módulo do rim como modelo
3. Demais 13 módulos
4. Acervo, área editorial e pagamentos
5. Migração dos dados, testes finais e publicação

Trabalhe em uma etapa por vez. Só avance com testes e build passando e com o meu ok.

## Perguntas em aberto para o Bruno

- Serviço de pagamento
- Duração e regras de cada plano
- O que a área editorial permite fazer e quem usa
- Hospedagem e domínio definitivos
- Participantes atuais: haverá migração?

Não decida esses pontos sozinho. Pergunte quando o trabalho depender deles.
