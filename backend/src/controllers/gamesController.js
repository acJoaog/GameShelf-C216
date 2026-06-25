const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

const includeRelations = {
  platform: true,
  genres: { include: { genre: true } }
}

const getAll = async (req, res, next) => {
  try {
    const { status, platformId, genreId } = req.query

    const where = {}
    if (status) where.status = status
    if (platformId) where.platformId = Number(platformId)
    if (genreId) where.genres = { some: { genreId: Number(genreId) } }

    const games = await prisma.game.findMany({
      where,
      include: includeRelations,
      orderBy: { createdAt: 'desc' }
    })

    res.json(games)
  } catch (err) {
    next(err)
  }
}

const getById = async (req, res, next) => {
  try {
    const game = await prisma.game.findUnique({
      where: { id: Number(req.params.id) },
      include: includeRelations
    })

    if (!game) return res.status(404).json({ error: 'Jogo não encontrado' })

    res.json(game)
  } catch (err) {
    next(err)
  }
}

const create = async (req, res, next) => {
  try {
    const { title, description, year, coverUrl, status, rating, hoursPlayed, platformId } = req.body

    if (!title) return res.status(400).json({ error: 'Título é obrigatório' })
    if (!platformId) return res.status(400).json({ error: 'Plataforma é obrigatória' })

    const game = await prisma.game.create({
      data: { title, description, year, coverUrl, status, rating, hoursPlayed, platformId: Number(platformId) },
      include: includeRelations
    })

    res.status(201).json(game)
  } catch (err) {
    next(err)
  }
}

const update = async (req, res, next) => {
  try {
    const { title, description, year, coverUrl, status, rating, hoursPlayed, platformId } = req.body

    const exists = await prisma.game.findUnique({ where: { id: Number(req.params.id) } })
    if (!exists) return res.status(404).json({ error: 'Jogo não encontrado' })

    const game = await prisma.game.update({
      where: { id: Number(req.params.id) },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(year !== undefined && { year }),
        ...(coverUrl !== undefined && { coverUrl }),
        ...(status !== undefined && { status }),
        ...(rating !== undefined && { rating }),
        ...(hoursPlayed !== undefined && { hoursPlayed }),
        ...(platformId !== undefined && { platformId: Number(platformId) })
      },
      include: includeRelations
    })

    res.json(game)
  } catch (err) {
    next(err)
  }
}

const remove = async (req, res, next) => {
  try {
    const exists = await prisma.game.findUnique({ where: { id: Number(req.params.id) } })
    if (!exists) return res.status(404).json({ error: 'Jogo não encontrado' })

    await prisma.game.delete({ where: { id: Number(req.params.id) } })

    res.status(204).send()
  } catch (err) {
    next(err)
  }
}

const addGenre = async (req, res, next) => {
  try {
    const gameId = Number(req.params.id)
    const { genreId } = req.body

    if (!genreId) return res.status(400).json({ error: 'genreId é obrigatório' })

    const relation = await prisma.gameGenre.create({
      data: { gameId, genreId: Number(genreId) }
    })

    res.status(201).json(relation)
  } catch (err) {
    next(err)
  }
}

const removeGenre = async (req, res, next) => {
  try {
    const gameId = Number(req.params.id)
    const genreId = Number(req.params.genreId)

    await prisma.gameGenre.delete({
      where: { gameId_genreId: { gameId, genreId } }
    })

    res.status(204).send()
  } catch (err) {
    next(err)
  }
}

module.exports = { getAll, getById, create, update, remove, addGenre, removeGenre }