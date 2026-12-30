// Revisao do conteudo: so administrador
const express = require('express');
const controller = require('../controllers/revisaoController');
const auth = require('../middlewares/auth');
const isAdmin = require('../middlewares/isAdmin');

const router = express.Router();
router.use(auth, isAdmin);

router.get('/', controller.listar);
router.get('/:slug', controller.ver);
router.put('/laminas/:id', controller.salvarLamina);
router.put('/questoes/:id', controller.salvarQuestao);
router.put('/etapas/:id', controller.salvarEtapa);

module.exports = router;
