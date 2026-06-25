const express = require('express')
const router = express.Router()
const genresController = require('../controllers/genresController')

router.get('/', genresController.getAll)
router.post('/', genresController.create)
router.delete('/:id', genresController.remove)

module.exports = router