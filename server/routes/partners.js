require('dotenv').config()
const express = require('express')
const adminAuthentication = require('../middlewares/adminAuthentication')
const Partner = require('../models/partner')
const { default: mongoose } = require('mongoose')
const cleanupImages = require('../services/cleanupImages')
const uploadOnCloudinary = require('../services/Cloudinary')
const upload = require('../services/Multer')

const router = express.Router()

// GET all partners (public)
router.get('/', async (req, res) => {
    try {
        const partners = await Partner.find().sort({ createdAt: -1 })
        return res.status(200).json({ partners })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

// POST add partner logo (admin)
router.post('/', adminAuthentication, upload.single('logo'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Logo image is required' })

    try {
        const uploaded = await uploadOnCloudinary(req.file.path)
        if (!uploaded?.url) return res.status(500).json({ error: 'Logo upload failed' })

        const partner = await Partner.create({ logo: uploaded.url })
        return res.status(201).json({ msg: 'Partner added successfully', partner })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

// DELETE partner (admin)
router.delete('/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid partner ID' })
    }

    try {
        const deleted = await Partner.findByIdAndDelete(id)
        if (!deleted) return res.status(404).json({ error: 'Partner not found' })
        return res.status(200).json({ msg: 'Partner deleted successfully', ...await cleanupImages([deleted.logo]) })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

module.exports = router
