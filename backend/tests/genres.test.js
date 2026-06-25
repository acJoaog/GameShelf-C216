const request = require('supertest')
const app = require('../src/app')
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

let genreId

beforeAll(async () => {
  await prisma.gameGenre.deleteMany()
  await prisma.genre.deleteMany()
})

afterAll(async () => {
  await prisma.gameGenre.deleteMany()
  await prisma.genre.deleteMany()
  await prisma.$disconnect()
})

describe('POST /genres', () => {
  it('deve criar um gênero', async () => {
    const res = await request(app)
      .post('/genres')
      .send({ name: 'RPG' })

    expect(res.status).toBe(201)
    expect(res.body.name).toBe('RPG')

    genreId = res.body.id
  })

  it('deve retornar 400 sem nome', async () => {
    const res = await request(app).post('/genres').send({})

    expect(res.status).toBe(400)
  })

  it('deve retornar 409 para nome duplicado', async () => {
    const res = await request(app)
      .post('/genres')
      .send({ name: 'RPG' })

    expect(res.status).toBe(409)
  })
})

describe('GET /genres', () => {
  it('deve retornar lista de gêneros', async () => {
    const res = await request(app).get('/genres')

    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
  })
})

describe('DELETE /genres/:id', () => {
  it('deve deletar um gênero', async () => {
    const res = await request(app).delete(`/genres/${genreId}`)

    expect(res.status).toBe(204)
  })

  it('deve retornar 404 para id inexistente', async () => {
    const res = await request(app).delete('/genres/999999')

    expect(res.status).toBe(404)
  })
})