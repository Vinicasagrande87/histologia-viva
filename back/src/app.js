// Monta a aplicacao Express, sem abrir a porta (os testes usam o app direto)
const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const sessao = require('./middlewares/sessao');
const csrf = require('./middlewares/csrf');
const rotas = require('./routes');

const app = express();
app.set('trust proxy', Number(process.env.PROXIES || 0)); // so confia em x-forwarded-for se houver proxy

// Em localhost nao ha https, entao nao pede ao navegador para trocar http por https
const producao = process.env.NODE_ENV === 'production';
app.use(helmet({ hsts: producao, contentSecurityPolicy: { directives: producao ? {} : { upgradeInsecureRequests: null } } }));

const api = express.Router();
api.use((req, res, next) => {
  res.set('Cache-Control', 'no-store'); // respostas com dados pessoais nao ficam em cache
  next();
});
api.use(express.json({ limit: '100kb' }), cookieParser());
api.use((req, res, next) => {
  if (!req.body || typeof req.body !== 'object') req.body = {}; // o Express 5 deixa undefined sem corpo
  next();
});
api.use(sessao, csrf, rotas);
api.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada' }));
app.use('/api', api);

// Depois do build do front, a propria API entrega as telas: tudo em um endereco so
const site = path.join(__dirname, '../../front/dist/front/browser');
if (fs.existsSync(site)) {
  app.use(express.static(site));
  app.get('/{*rota}', (req, res) => res.sendFile(path.join(site, 'index.html')));
}

// Tratamento de erros, sempre por ultimo
app.use((erro, req, res, next) => {
  if (erro.name === 'AppError') return res.status(erro.status).json({ erro: erro.message });
  if (erro.type?.startsWith('entity.')) return res.status(erro.status).json({ erro: 'Dados enviados em formato inválido' });
  console.error(erro);
  return res.status(500).json({ erro: 'Erro interno no servidor' });
});

module.exports = app;
