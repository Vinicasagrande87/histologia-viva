// Cadastro, login e senha
const express = require('express');
const controller = require('../controllers/authController');
const auth = require('../middlewares/auth');
const { limitar } = require('../middlewares/limiteTentativas');

const router = express.Router();

router.get('/eu', controller.eu);
router.post('/cadastro', limitar({ prefixo: 'cadastro', maximo: 10, janelaMinutos: 60 }), controller.cadastrar);
router.post('/login', controller.login); // a trava de login fica no controller, conta so os erros
router.post('/sair', controller.sair);
router.post('/convite', limitar({ prefixo: 'convite', maximo: 20, janelaMinutos: 60 }), controller.aceitarConvite);
router.patch('/senha', auth, limitar({ prefixo: 'senha', maximo: 10, janelaMinutos: 15 }), controller.trocarSenha);

module.exports = router;
