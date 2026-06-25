const express = require('express')
const router = express.Router()
const platformsController = require('../controllers/platformsController')

router.get('/', platformsController.getAll)
router.post('/', platformsController.create)
router.delete('/:id', platformsController.remove)

module.exports = router