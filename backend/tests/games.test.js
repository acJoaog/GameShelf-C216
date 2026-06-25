const request = require('supertest')
const app = require('../src/app')
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

let platformId
let gameId
let genreId

beforeAll(async () => {
  await prisma.gameGenre.deleteMany()
  await prisma.game.deleteMany()
  await prisma.genre.deleteMany()
  await prisma.platform.deleteMany()

  const platform = await prisma.platform.create({ data: { name: 'Test Platform' } })
  platformId = platform.id

  const genre = await prisma.genre.create({ data: { name: 'Test Genre' } })
  genreId = genre.id
})

afterAll(async () => {
  await prisma.gameGenre.deleteMany()
  await prisma.game.deleteMany()
  await prisma.genre.deleteMany()
  await prisma.platform.deleteMany()
  await prisma.$disconnect()
})

describe('POST /games', () => {
  it('deve criar um jogo com dados válidos', async () => {
    const res = await request(app)
      .post('/games')
      .send({ title: 'Elden Ring', year: 2022, platformId })

    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('id')
    expect(res.body.title).toBe('Elden Ring')

    gameId = res.body.id
  })

  it('deve retornar 400 sem título', async () => {
    const res = await request(app)
      .post('/games')
      .send({ platformId })

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('deve retornar 400 sem plataforma', async () => {
    const res = await request(app)
      .post('/games')
      .send({ title: 'Celeste' })

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })
})

describe('GET /games', () => {
  it('deve retornar lista de jogos', async () => {
    const res = await request(app).get('/games')

    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body.length).toBeGreaterThan(0)
  })

  it('deve filtrar por status', async () => {
    const res = await request(app).get('/games?status=WANT_TO_PLAY')

    expect(res.status).toBe(200)
    res.body.forEach(game => expect(game.status).toBe('WANT_TO_PLAY'))
  })
})

describe('GET /games/:id', () => {
  it('deve retornar um jogo pelo id', async () => {
    const res = await request(app).get(`/games/${gameId}`)

    expect(res.status).toBe(200)
    expect(res.body.id).toBe(gameId)
  })

  it('deve retornar 404 para id inexistente', async () => {
    const res = await request(app).get('/games/999999')

    expect(res.status).toBe(404)
  })
})

describe('PUT /games/:id', () => {
  it('deve atualizar um jogo', async () => {
    const res = await request(app)
      .put(`/games/${gameId}`)
      .send({ status: 'PLAYING', hoursPlayed: 10 })

    expect(res.status).toBe(200)
    expect(res.body.status).toBe('PLAYING')
    expect(res.body.hoursPlayed).toBe(10)
  })

  it('deve retornar 404 para id inexistente', async () => {
    const res = await request(app)
      .put('/games/999999')
      .send({ status: 'PLAYING' })

    expect(res.status).toBe(404)
  })
})

describe('POST /games/:id/genres', () => {
  it('deve adicionar um gênero ao jogo', async () => {
    const res = await request(app)
      .post(`/games/${gameId}/genres`)
      .send({ genreId })

    expect(res.status).toBe(201)
    expect(res.body.gameId).toBe(gameId)
    expect(res.body.genreId).toBe(genreId)
  })
})

describe('DELETE /games/:id/genres/:genreId', () => {
  it('deve remover um gênero do jogo', async () => {
    const res = await request(app)
      .delete(`/games/${gameId}/genres/${genreId}`)

    expect(res.status).toBe(204)
  })
})

describe('DELETE /games/:id', () => {
  it('deve deletar um jogo', async () => {
    const res = await request(app).delete(`/games/${gameId}`)

    expect(res.status).toBe(204)
  })

  it('deve retornar 404 para id inexistente', async () => {
    const res = await request(app).delete('/games/999999')

    expect(res.status).toBe(404)
  })
})