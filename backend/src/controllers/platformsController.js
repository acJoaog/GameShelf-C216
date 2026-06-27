const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

const getAll = async (req, res, next) => {
  try {
    const platforms = await prisma.platform.findMany({ orderBy: { name: 'asc' } })
    res.json(platforms)
  } catch (err) {
    next(err)
  }
}

const create = async (req, res, next) => {
  try {
    const { name } = req.body
    if (!name) return res.status(400).json({ error: 'Nome é obrigatório' })

    const platform = await prisma.platform.create({ data: { name } })
    res.status(201).json(platform)
  } catch (err) {
    next(err)
  }
}

const remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    if (isNaN(id)) return res.status(404).json({ error: 'Plataforma não encontrada' })

    const exists = await prisma.platform.findUnique({ where: { id } })
    if (!exists) return res.status(404).json({ error: 'Plataforma não encontrada' })

    await prisma.platform.delete({ where: { id } })
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}

module.exports = { getAll, create, remove }