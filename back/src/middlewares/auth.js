// Exige login
module.exports = function auth(req, res, next) {
  if (!req.usuario) return res.status(401).json({ erro: 'Entre na sua conta para continuar' });
  return next();
};
