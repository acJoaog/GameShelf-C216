const request = require('supertest')
const express = require('express')
const errorHandler = require('../src/middlewares/errorHandler')

function buildApp(errorFactory) {
  const app = express()
  app.use(express.json())

  app.get('/test', (req, res, next) => {
    next(errorFactory())
  })

  app.use(errorHandler)
  return app
}

describe('errorHandler — Prisma P2002 (unique constraint)', () => {
  it('deve retornar 409 com mensagem de registro duplicado', async () => {
    const app = buildApp(() => ({ code: 'P2002' }))

    const res = await request(app).get('/test')

    expect(res.status).toBe(409)
    expect(res.body.error).toBe('Registro já existe')
  })
})

describe('errorHandler — Prisma P2025 (not found)', () => {
  it('deve retornar 404 com mensagem de não encontrado', async () => {
    const app = buildApp(() => ({ code: 'P2025' }))

    const res = await request(app).get('/test')

    expect(res.status).toBe(404)
    expect(res.body.error).toBe('Registro não encontrado')
  })
})

describe('errorHandler — erro com status customizado', () => {
  it('deve usar o status do erro quando definido', async () => {
    const app = buildApp(() => ({ status: 422, message: 'Dados inválidos' }))

    const res = await request(app).get('/test')

    expect(res.status).toBe(422)
    expect(res.body.error).toBe('Dados inválidos')
  })

  it('deve retornar 400 com mensagem customizada', async () => {
    const app = buildApp(() => ({ status: 400, message: 'Bad request' }))

    const res = await request(app).get('/test')

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Bad request')
  })
})

describe('errorHandler — erro genérico sem status', () => {
  it('deve retornar 500 quando erro não tem status', async () => {
    const app = buildApp(() => new Error('algo quebrou'))

    const res = await request(app).get('/test')

    expect(res.status).toBe(500)
    expect(res.body.error).toBe('algo quebrou')
  })

  it('deve retornar 500 com mensagem padrão quando erro não tem message', async () => {
    const app = buildApp(() => ({}))

    const res = await request(app).get('/test')

    expect(res.status).toBe(500)
    expect(res.body.error).toBe('Erro interno do servidor')
  })
})

describe('errorHandler — formato da resposta', () => {
  it('deve sempre retornar objeto com campo error', async () => {
    const app = buildApp(() => new Error('qualquer'))

    const res = await request(app).get('/test')

    expect(res.body).toHaveProperty('error')
    expect(typeof res.body.error).toBe('string')
  })

  it('código Prisma não deve vazar na resposta', async () => {
    const app = buildApp(() => ({ code: 'P2002' }))

    const res = await request(app).get('/test')

    expect(res.body).not.toHaveProperty('code')
    expect(res.body).not.toHaveProperty('stack')
  })
})