const router = require('express').Router()
const CompleteBoq = require('../models/completeBoq')
const adminAuthentication = require('../middlewares/adminAuthentication')

router.use(adminAuthentication)
router.get('/', async (req, res) => {
    try {
        const estimates = await CompleteBoq.find().sort({ updatedAt: -1 }).lean()
        res.json({ estimates })
    } catch {
        res.status(500).json({ error: 'Could not load saved projects.' })
    }
})

async function save(req, res) {
    try {
        const { project, client, location, works, gst, __v } = req.body
        const doc = req.params.id ? await CompleteBoq.findById(req.params.id) : new CompleteBoq()
        if (!doc) return res.status(404).json({ error: 'Project not found.' })
        if (!doc.isNew && doc.__v !== __v) {
            return res.status(409).json({ error: 'This project has changed. Reload before saving.' })
        }
        if (!Array.isArray(works)) return res.status(400).json({ error: 'Work details are required.' })
        doc.set({ project, client, location, works, gst })
        await doc.save()
        res.status(req.params.id ? 200 : 201).json({ estimate: doc })
    } catch (err) {
        res.status(400).json({ error: err.name === 'Error' ? err.message : 'Could not save. Check the project details and amounts.' })
    }
}

router.post('/', save)
router.put('/:id', save)
module.exports = router
