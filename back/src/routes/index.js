// Junta todas as rotas da API
const express = require('express');
const auth = require('../middlewares/auth');
const isAdmin = require('../middlewares/isAdmin');
const gestao = require('../controllers/gestaoController');

const router = express.Router();

router.use('/auth', require('./auth.routes'));
router.use('/conta', require('./conta.routes'));
router.use('/participantes', require('./participante.routes'));
router.use('/planos', require('./plano.routes'));
router.use('/atlas', require('./atlas.routes'));
router.use('/revisao', require('./revisao.routes'));
router.get('/painel', auth, isAdmin, gestao.resumo);
router.get('/pedidos', auth, isAdmin, gestao.pedidos);
router.get('/historico', auth, isAdmin, gestao.historico);

module.exports = router;
