const request = require('supertest')
const app = require('../src/app')
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

beforeAll(async () => {
  await prisma.$executeRawUnsafe('TRUNCATE "GameGenre", "Game", "Platform" RESTART IDENTITY CASCADE')
})

afterAll(async () => {
  await prisma.$executeRawUnsafe('TRUNCATE "GameGenre", "Game", "Platform" RESTART IDENTITY CASCADE')
  await prisma.$disconnect()
})

describe('GET /platforms', () => {
  it('deve retornar lista vazia quando não há plataformas', async () => {
    const res = await request(app).get('/platforms')

    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body).toHaveLength(0)
  })

  it('deve retornar lista de plataformas ordenada por nome', async () => {
    await prisma.platform.createMany({
      data: [{ name: 'Xbox' }, { name: 'PC' }, { name: 'PS5' }]
    })

    const res = await request(app).get('/platforms')

    expect(res.status).toBe(200)
    expect(res.body.length).toBe(3)
    expect(res.body[0].name).toBe('PC')
    expect(res.body[1].name).toBe('PS5')
    expect(res.body[2].name).toBe('Xbox')

    await prisma.$executeRawUnsafe('TRUNCATE "GameGenre", "Game", "Platform" RESTART IDENTITY CASCADE')
  })

  it('deve retornar objetos com id e name', async () => {
    const created = await prisma.platform.create({ data: { name: 'Switch' } })

    const res = await request(app).get('/platforms')

    expect(res.status).toBe(200)
    expect(res.body[0]).toHaveProperty('id')
    expect(res.body[0]).toHaveProperty('name')
    expect(res.body[0].id).toBe(created.id)

    await prisma.$executeRawUnsafe('TRUNCATE "GameGenre", "Game", "Platform" RESTART IDENTITY CASCADE')
  })
})

describe('POST /platforms', () => {
  afterEach(async () => {
    await prisma.$executeRawUnsafe('TRUNCATE "GameGenre", "Game", "Platform" RESTART IDENTITY CASCADE')
  })

  it('deve criar uma plataforma com nome válido', async () => {
    const res = await request(app)
      .post('/platforms')
      .send({ name: 'PS5' })

    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('id')
    expect(res.body.name).toBe('PS5')
  })

  it('deve retornar 400 quando name está ausente', async () => {
    const res = await request(app)
      .post('/platforms')
      .send({})

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
    expect(res.body.error).toBe('Nome é obrigatório')
  })

  it('deve retornar 400 quando name é string vazia', async () => {
    const res = await request(app)
      .post('/platforms')
      .send({ name: '' })

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
    expect(res.body.error).toBe('Nome é obrigatório')
  })

  it('deve retornar 400 quando body está vazio', async () => {
    const res = await request(app)
      .post('/platforms')
      .send()

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('deve retornar 409 quando plataforma já existe', async () => {
    await prisma.platform.create({ data: { name: 'PC' } })

    const res = await request(app)
      .post('/platforms')
      .send({ name: 'PC' })

    expect(res.status).toBe(409)
    expect(res.body.error).toBe('Registro já existe')
  })

  it('deve ignorar campos extras no body', async () => {
    const res = await request(app)
      .post('/platforms')
      .send({ name: 'Switch', foo: 'bar', extra: 123 })

    expect(res.status).toBe(201)
    expect(res.body.name).toBe('Switch')
    expect(res.body).not.toHaveProperty('foo')
  })
})

describe('DELETE /platforms/:id', () => {
  it('deve deletar uma plataforma existente', async () => {
    const platform = await prisma.platform.create({ data: { name: 'Xbox' } })

    const res = await request(app).delete(`/platforms/${platform.id}`)

    expect(res.status).toBe(204)
    expect(res.body).toEqual({})

    const deleted = await prisma.platform.findUnique({ where: { id: platform.id } })
    expect(deleted).toBeNull()
  })

  it('deve retornar 404 para id inexistente', async () => {
    const res = await request(app).delete('/platforms/999999')

    expect(res.status).toBe(404)
    expect(res.body.error).toBe('Plataforma não encontrada')
  })

  it('deve retornar 404 ao tentar deletar a mesma plataforma duas vezes', async () => {
    const platform = await prisma.platform.create({ data: { name: 'PC' } })

    await request(app).delete(`/platforms/${platform.id}`)
    const res = await request(app).delete(`/platforms/${platform.id}`)

    expect(res.status).toBe(404)

    await prisma.$executeRawUnsafe('TRUNCATE "GameGenre", "Game", "Platform" RESTART IDENTITY CASCADE')
  })

  it('deve tratar id não numérico retornando 404', async () => {
    const res = await request(app).delete('/platforms/abc')

    expect(res.status).toBe(404)
  })
})