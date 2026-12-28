// Planos: so administrador (o participante ve os dele em /conta)
const express = require('express');
const controller = require('../controllers/planoController');
const auth = require('../middlewares/auth');
const isAdmin = require('../middlewares/isAdmin');

const router = express.Router();
router.use(auth, isAdmin);

router.get('/', controller.listar);
router.post('/', controller.criar);
router.patch('/:id', controller.atualizar);

module.exports = router;
