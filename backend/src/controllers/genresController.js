const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

const getAll = async (req, res, next) => {
  try {
    const genres = await prisma.genre.findMany({ orderBy: { name: 'asc' } })
    res.json(genres)
  } catch (err) {
    next(err)
  }
}

const create = async (req, res, next) => {
  try {
    const { name } = req.body
    if (!name) return res.status(400).json({ error: 'Nome é obrigatório' })

    const genre = await prisma.genre.create({ data: { name } })
    res.status(201).json(genre)
  } catch (err) {
    next(err)
  }
}

const remove = async (req, res, next) => {
  try {
    const exists = await prisma.genre.findUnique({ where: { id: Number(req.params.id) } })
    if (!exists) return res.status(404).json({ error: 'Gênero não encontrado' })

    await prisma.genre.delete({ where: { id: Number(req.params.id) } })
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}

module.exports = { getAll, create, remove }