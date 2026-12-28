// So administrador. Usar sempre depois do "auth".
module.exports = function isAdmin(req, res, next) {
  if (req.usuario?.papel !== 'administrador') return res.status(403).json({ erro: 'Acesso restrito ao administrador' });
  return next();
};
