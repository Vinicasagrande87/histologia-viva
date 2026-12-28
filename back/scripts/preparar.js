// Cria o .env a partir do .env.example, com um JWT_SECRET aleatorio. Nao mexe em .env existente.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const destino = path.join(__dirname, '..', '.env');
if (fs.existsSync(destino)) {
  console.log('.env ja existe, mantido como esta');
} else {
  const modelo = fs.readFileSync(path.join(__dirname, '..', '.env.example'), 'utf8');
  fs.writeFileSync(destino, modelo.replace('JWT_SECRET=', `JWT_SECRET=${crypto.randomBytes(48).toString('hex')}`));
  console.log('.env criado');
}
