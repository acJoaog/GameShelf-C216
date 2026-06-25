const express = require('express')
const cors = require('cors')

const gamesRouter = require('./routes/games')
const genresRouter = require('./routes/genres')
const platformsRouter = require('./routes/platforms')

const errorHandler = require('./middlewares/errorHandler')
const logger = require('./middlewares/logger')

const app = express()

app.use(cors())
app.use(express.json())
app.use(logger)

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/games', gamesRouter)
app.use('/genres', genresRouter)
app.use('/platforms', platformsRouter)

app.use(errorHandler)

if (require.main === module) {
  const PORT = process.env.PORT || 3000
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`)
  })
}

module.exports = app