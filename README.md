# Histologia Viva

- Etapa 1: cadastro, login, planos, liberação de acesso e painel do administrador.
- Etapa 2: visualizador de lâminas e módulo do rim (lâminas, Néfron vivo, ultraestrutura e prática).

Usuários e planos são fictícios e não há pagamento real. O módulo do rim usa imagens reais de acervos abertos e **aguarda revisão do Dr. Bruno**.

## Abrir no computador

Precisa do Node 22.22.3 ou mais novo na linha 22, 24.15 ou mais novo na linha 24, ou 26. Não precisa instalar banco de dados.

Na primeira vez, na pasta do projeto:

```
npm run instalar
npm run preparar
```

`preparar` cria o `back/.env`, as tabelas, os dados de exemplo e o conteúdo do rim. **Rodar de novo apaga o banco local e recria os exemplos.**

Para abrir:

```
npm run abrir
```

Acesse http://localhost:3000. Para parar, use Ctrl+C.

| Conta de exemplo | Situação |
|---|---|
| admin@exemplo.com | Administrador |
| ana@exemplo.com | Acesso vigente |
| bento@exemplo.com | Planos autorizados, sem acesso |
| carla@exemplo.com | Acesso vencido |
| davi@exemplo.com | Pré-cadastrado, ainda sem senha |

Senha das contas de exemplo: `histologia123`

## Programar

Em dois terminais, com atualização automática em http://localhost:4200:

```
cd back
npm run dev
```

```
cd front
npm start
```

## Testes

```
npm test
npm run build
npm run test:e2e
```

O `test:e2e` usa o Microsoft Edge, o último build e um banco separado. Para usar o Chrome, defina `NAVEGADOR=chrome`.

## Banco

- Desenvolvimento: `back/data/dev.sqlite3`
- Nova migration: `npx knex migrate:make nome`, na pasta `back`
- Aplicar migrations sem apagar dados: `npm run migrate`, na pasta `back`
- Produção: `NODE_ENV=production`, com `DATABASE_URL` (PostgreSQL) e `JWT_SECRET` definidos

## Publicação (Vercel e Supabase)

Cada envio para a branch `main` publica o site. A Vercel compila o Angular e roda a API em `api/index.js` (ver `vercel.json`). O banco é o PostgreSQL do Supabase, no schema `histologia`, com um usuário próprio (`histologia_app`). Esse schema não aparece na API pública do Supabase.

Variáveis na Vercel:

| Nome | Valor |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | conexão do transaction pooler, porta 6543, sem `sslmode` |
| `JWT_SECRET` | 32 caracteres aleatórios ou mais |
| `PASTA_CONTEUDO` | `acervo-aberto` |
| `PROXIES` | `1` |

Na pasta `back`, com `NODE_ENV=production` e `DATABASE_URL` na porta **5432**:

- Migrations novas: `npm run migrate`, antes de publicar o código que depende delas.
- Banco vazio: `npm run iniciar:producao`, com `ADMIN_NOME`, `ADMIN_EMAIL` e `ADMIN_SENHA`.
- Conteúdo do rim: `npm run conteudo:rim`, com `PERMITIR_EM_REVISAO=1` enquanto o Bruno não revisar.
- Testes da API no PostgreSQL: `TESTE_DATABASE_URL=... npm test -- --testTimeout=60000`. **Apagam tudo**: use um usuário e um schema só para isso.

## Página inicial

- Fica em `front/src/app/inicio/` e aparece só para quem não entrou. Quem já entrou vai direto para a sua área.
- As imagens de demonstração estão em `front/public/inicio/` e são **públicas**: use ali só imagens com licença aberta e crédito no rodapé.
- Ao publicar um módulo novo, atualize a lista em `inicio.dados.ts`.

## Conteúdo do atlas

- Órgãos, lâminas, contornos, questões e textos ficam no banco (`back/migrations/20261229000001_create_atlas.js`).
- As imagens ficam em `back/conteudo/`, fora do Git e do site público. A API só as entrega a quem tem acesso vigente.
- Toda lâmina exige uma fonte, e toda fonte exige licença.
- Os contornos são pontos de 0 a 1, relativos à largura e à altura da imagem.
- O conteúdo do rim está em `back/acervo-aberto/rim/`: imagens com licença aberta e `conteudo.js`, com fontes, contornos, textos e questões. Pode ir para o Git, porque as licenças permitem redistribuir com o crédito.
- `npm run conteudo:rim`, na pasta `back`, carrega esse conteúdo no banco. Troca só o rim. Recusa rodar em produção ou se algo do rim já estiver marcado como revisado.
- A tela **Administração > Revisão** corrige textos, contornos, questões e etapas e aprova cada item. Depois da primeira correção feita ali, `conteudo:rim` se recusa a rodar, para não apagar o trabalho.
- O aviso "Conteúdo em revisão" some quando todas as lâminas, questões e etapas do módulo tiverem `revisado` verdadeiro no banco.
- `npm run seed:atlas`, na pasta `back`, recria o atlas de exemplo, com figuras geométricas usadas nos testes. Apaga o conteúdo do atlas, mas não mexe em usuários, planos e acessos.

## API

Todas começam com `/api`. As de administrador exigem esse papel no servidor.

| Área | Rotas |
|---|---|
| Entrada | `GET /auth/eu`, `POST /auth/cadastro`, `/auth/login`, `/auth/sair`, `/auth/convite`, `PATCH /auth/senha` |
| Conta | `GET`, `PATCH`, `DELETE /conta` |
| Atlas (acesso vigente) | `GET /atlas`, `/atlas/:slug`, `/atlas/:slug/questoes`, `/atlas/laminas/:id/imagem`; `POST /atlas/questoes/:id/resposta` |
| Participantes (admin) | `GET`, `POST /participantes`; `POST /participantes/lote`; `GET`, `PATCH`, `DELETE /participantes/:id`; `POST /participantes/:id/convite` |
| Acesso (admin) | `POST /participantes/:id/autorizacoes`; `DELETE .../autorizacoes/:id`; `POST /participantes/:id/acessos`; `PATCH`, `DELETE .../acessos/:id` |
| Planos (admin) | `GET`, `POST /planos`; `PATCH /planos/:id` |
| Revisão (admin) | `GET /revisao`, `/revisao/:slug`; `PUT /revisao/laminas/:id`, `/revisao/questoes/:id`, `/revisao/etapas/:id` |
| Consulta (admin) | `GET /painel`, `/pedidos`, `/historico` |
