const router = require('express').Router()
const multer = require('multer')
const isEmail = require('validator/lib/isEmail')
const Application = require('../models/careerApplication')
const admin = require('../middlewares/adminAuthentication')

const limit = 2 * 1024 * 1024
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { files:1, fields:2, parts:4, fieldSize:512, fileSize:limit + 1 }
}).single('resume')

router.post('/', require('../middlewares/rateLimit').careers, (req,res,next) => {
    upload(req,res,error => {
        if (error) return res.status(400).json({error:'Please attach one PDF up to 2 MB.'})
        next()
    })
}, async (req,res,next) => {
    const name = typeof req.body?.name === 'string' && req.body.name.trim()
    const email = typeof req.body?.email === 'string' && req.body.email.trim().toLowerCase()
    if (!name || name.length > 100 || /[\x00-\x1f]/.test(name) || !email || !isEmail(email)) {
        return res.status(400).json({error:'Enter your name and a valid email address.'})
    }
    const file = req.file
    if (!file || file.mimetype !== 'application/pdf' || !/\.pdf$/i.test(file.originalname) ||
        file.size > limit || !file.buffer.subarray(0,5).equals(Buffer.from('%PDF-')) ||
        !file.buffer.subarray(-1024).includes('%%EOF')) {
        return res.status(400).json({error:'Attach a valid PDF résumé up to 2 MB.'})
    }
    try {
        // Wait for the unique email index even on the first cold start.
        await Application.init()
        await Application.create({name, email, resume:file.buffer})
    } catch (error) {
        if (error.code !== 11000) return next(error)
    }
    // Identical responses keep the applicant list private.
    res.status(200).json({ok:true})
})

router.get('/', admin, async (req,res,next) => {
    const page = Number(req.query.page || 1)
    if (!Number.isSafeInteger(page) || page < 1 || page > 100000) return res.sendStatus(400)
    try {
        const rows = await Application.find().select('name email createdAt')
            .sort({_id:-1}).skip((page-1)*20).limit(21).lean()
        res.json({applications:rows.slice(0,20), more:rows.length > 20})
    } catch (error) { next(error) }
})

router.get('/:id/resume', admin, async (req,res,next) => {
    if (!/^[a-f0-9]{24}$/i.test(req.params.id)) return res.sendStatus(404)
    try {
        const record = await Application.findById(req.params.id).select('resume')
        if (!record) return res.sendStatus(404)
        res.set('Content-Security-Policy', "default-src 'none'; sandbox")
        res.attachment('resume-' + record.id + '.pdf').send(record.resume)
    } catch (error) { next(error) }
})

module.exports = router
