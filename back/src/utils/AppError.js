// Erro de regra de negocio, com o status HTTP que deve ser respondido
class AppError extends Error {
  constructor(mensagem, status = 400) {
    super(mensagem);
    this.status = status;
    this.name = 'AppError';
  }
}

module.exports = AppError;
