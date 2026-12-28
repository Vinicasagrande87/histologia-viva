// Conteudo do atlas: so com acesso vigente (ou administrador). Usar depois do "auth".
const acessoService = require('../services/acessoService');

module.exports = async function acessoVigente(req, res, next) {
  if (req.usuario.papel !== 'administrador' && !(await acessoService.vigente(req.usuario.id))) {
    return res.status(403).json({ erro: 'Você ainda não tem acesso vigente ao atlas' });
  }
  return next();
};
