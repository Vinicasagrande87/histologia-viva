// Testes no navegador (usa o Microsoft Edge ja instalado no Windows).
// Sobem uma API propria na porta 3100, com banco separado do de desenvolvimento.
// Precisam do front compilado: rode "npm run build" antes.
const path = require('path');
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 2,
  use: { baseURL: 'http://localhost:3100', channel: process.env.NAVEGADOR || 'msedge', locale: 'pt-BR', screenshot: 'only-on-failure' },
  webServer: {
    command: 'npm run migrate && npm run seed && npm start',
    cwd: path.join(__dirname, 'back'),
    url: 'http://localhost:3100/api/auth/eu',
    reuseExistingServer: false,
    env: {
      PORT: '3100',
      NODE_ENV: 'development',
      DB_ARQUIVO: path.join(__dirname, 'back', 'data', 'e2e.sqlite3'),
      JWT_SECRET: 'segredo-usado-somente-nos-testes-de-navegador',
    },
  },
});
