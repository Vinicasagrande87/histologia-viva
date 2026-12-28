// Atlas: exige login E acesso vigente, inclusive para as imagens
const express = require('express');
const controller = require('../controllers/atlasController');
const auth = require('../middlewares/auth');
const acessoVigente = require('../middlewares/acessoVigente');

const router = express.Router();
router.use(auth, acessoVigente);

router.get('/', controller.listar);
router.get('/laminas/:id/imagem', controller.imagem);
router.post('/questoes/:id/resposta', controller.responder);
router.get('/:slug', controller.ver);
router.get('/:slug/questoes', controller.questoes);

module.exports = router;
