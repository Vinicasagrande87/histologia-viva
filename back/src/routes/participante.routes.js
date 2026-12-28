// Participantes: so administrador
const express = require('express');
const controller = require('../controllers/participanteController');
const auth = require('../middlewares/auth');
const isAdmin = require('../middlewares/isAdmin');

const router = express.Router();
router.use(auth, isAdmin);

router.get('/', controller.listar);
router.post('/', controller.criar);
router.post('/lote', controller.criarLote);
router.get('/:id', controller.ver);
router.patch('/:id', controller.atualizar);
router.delete('/:id', controller.excluir);
router.post('/:id/convite', controller.gerarConvite);
router.post('/:id/autorizacoes', controller.autorizar);
router.delete('/:id/autorizacoes/:autorizacaoId', controller.revogarAutorizacao);
router.post('/:id/acessos', controller.liberar);
router.patch('/:id/acessos/:acessoId', controller.mudarPrazo);
router.delete('/:id/acessos/:acessoId', controller.revogarAcesso);

module.exports = router;
