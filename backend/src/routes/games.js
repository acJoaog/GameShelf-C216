const express = require('express')
const router = express.Router()
const gamesController = require('../controllers/gamesController')

router.get('/', gamesController.getAll)
router.get('/:id', gamesController.getById)
router.post('/', gamesController.create)
router.put('/:id', gamesController.update)
router.delete('/:id', gamesController.remove)

router.post('/:id/genres', gamesController.addGenre)
router.delete('/:id/genres/:genreId', gamesController.removeGenre)

module.exports = router