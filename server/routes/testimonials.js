require('dotenv').config()
const express = require('express')
const adminAuthentication = require('../middlewares/adminAuthentication')
const Testimonial = require('../models/testimonial')
const { default: mongoose } = require('mongoose')
const cleanupImages = require('../services/cleanupImages')
const uploadOnCloudinary = require('../services/Cloudinary')
const upload = require('../services/Multer')

const router = express.Router()

router.get('/', async (req, res) => {
    try {
        const testimonials = await Testimonial.find().sort({ createdAt: -1 })
        return res.status(200).json({ testimonials })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.post('/', adminAuthentication, upload.single('image'), async (req, res) => {
    const { name, role, quote, mediaType, youtubeURL } = req.body

    if (!name?.trim() || !quote?.trim()) {
        return res.status(400).json({ error: 'Name and review text are required' })
    }

    if (!['image', 'youtube'].includes(mediaType)) {
        return res.status(400).json({ error: 'Media type must be image or youtube' })
    }

    try {
        let imageUrl = ''

        if (mediaType === 'image') {
            if (req.file) {
                const uploaded = await uploadOnCloudinary(req.file.path)
                if (!uploaded?.url) {
                    return res.status(500).json({ error: 'Image upload failed' })
                }
                imageUrl = uploaded.secure_url || uploaded.url
            }
        } else if (!youtubeURL?.trim()) {
            return res.status(400).json({ error: 'YouTube URL is required' })
        }

        const testimonial = await Testimonial.create({
            name: name.trim(),
            role: role?.trim() || '',
            quote: quote.trim(),
            mediaType,
            imageUrl,
            youtubeURL: mediaType === 'youtube' ? youtubeURL.trim() : '',
        })

        return res.status(201).json({ msg: 'Review added successfully', testimonial })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.patch('/:id', adminAuthentication, upload.single('image'), async (req, res) => {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid review ID' })
    }

    const { name, role, quote, mediaType, youtubeURL } = req.body

    if (!name?.trim() || !quote?.trim()) {
        return res.status(400).json({ error: 'Name and review text are required' })
    }

    if (mediaType && !['image', 'youtube'].includes(mediaType)) {
        return res.status(400).json({ error: 'Media type must be image or youtube' })
    }

    try {
        const existing = await Testimonial.findById(id)
        if (!existing) return res.status(404).json({ error: 'Review not found' })

        const nextType = mediaType || existing.mediaType
        const updates = {
            name: name.trim(),
            role: role?.trim() || '',
            quote: quote.trim(),
            mediaType: nextType,
        }

        if (nextType === 'youtube') {
            const url = (youtubeURL || existing.youtubeURL || '').trim()
            if (!url) {
                return res.status(400).json({ error: 'YouTube URL is required' })
            }
            updates.youtubeURL = url
            if (req.file) {
                const uploaded = await uploadOnCloudinary(req.file.path)
                if (!uploaded?.url) return res.status(500).json({error:'Image upload failed'})
                updates.imageUrl = uploaded.secure_url || uploaded.url
            } else if (String(req.body.removeImage) === 'true') {
                updates.imageUrl = ''
            }
        } else {
            updates.youtubeURL = ''
            if (req.file) {
                const uploaded = await uploadOnCloudinary(req.file.path)
                if (!uploaded?.url) {
                    return res.status(500).json({ error: 'Image upload failed' })
                }
                updates.imageUrl = uploaded.secure_url || uploaded.url
            } else if (String(req.body.removeImage) === 'true') {
                updates.imageUrl = ''
            }
        }

        const testimonial = await Testimonial.findOneAndUpdate(
            { _id:id, imageUrl:existing.imageUrl }, updates, { new:true }
        )
        if (!testimonial) return res.status(409).json({error:'Review changed. Refresh and try again.'})
        const cleanup = existing.imageUrl !== testimonial.imageUrl ? await cleanupImages([existing.imageUrl]) : {}
        return res.status(200).json({ msg: 'Review updated successfully', testimonial, ...cleanup })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.delete('/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid review ID' })
    }

    try {
        const deleted = await Testimonial.findByIdAndDelete(id)
        if (!deleted) return res.status(404).json({ error: 'Review not found' })
        return res.status(200).json({ msg: 'Review deleted successfully', ...await cleanupImages([deleted.imageUrl]) })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

module.exports = router
