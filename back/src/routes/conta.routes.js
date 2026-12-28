// Area do participante: exige login
const express = require('express');
const controller = require('../controllers/contaController');
const auth = require('../middlewares/auth');
const { limitar } = require('../middlewares/limiteTentativas');

const router = express.Router();
router.use(auth);

router.get('/', controller.ver);
router.patch('/', controller.atualizar);
router.delete('/', limitar({ prefixo: 'excluir', maximo: 10, janelaMinutos: 15 }), controller.excluir);

module.exports = router;
