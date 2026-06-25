const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.path}`, err)

  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'Registro já existe' })
  }

  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Registro não encontrado' })
  }

  const status = err.status || 500
  const message = err.message || 'Erro interno do servidor'

  res.status(status).json({ error: message })
}

module.exports = errorHandler