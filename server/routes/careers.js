const router = require('express').Router()

const isEmail = require('validator/lib/isEmail')
const Application = require('../models/careerApplication')
const admin = require('../middlewares/adminAuthentication')

// Parse links locally. Never request, follow or preview applicant-controlled URLs.
function resumeLink(value) {
    if (!value || /[\\\s]/.test(value)) return null
    try {
        const url = new URL(value)
        if (url.protocol !== 'https:' || url.username || url.password || url.port) return null
        const paths = {
            'drive.google.com': /^\/(file\/d\/[\w-]+|open\b)/,
            'docs.google.com': /^\/document\/d\/[\w-]+/,
            '1drv.ms': /^\/(b|w|u)\//,
            'onedrive.live.com': /^\/(?:\?id=|view|redir|personal|:)/i,
            'www.dropbox.com': /^\/(s|scl\/fi)\//,
            'dropbox.com': /^\/(s|scl\/fi)\//
        }
        if (!Object.hasOwn(paths,url.hostname) || !paths[url.hostname].test(url.pathname+url.search)) return null
        if (url.pathname==='/open' && !url.searchParams.get('id')) return null
        return url.href.length <= 2048 ? url.href : null
    } catch { return null }
}

router.post('/', require('../middlewares/rateLimit').careers, async (req,res,next) => {
    const name = typeof req.body?.name === 'string' && req.body.name.trim()
    const email = typeof req.body?.email === 'string' && req.body.email.trim().toLowerCase()
    if (!name || name.length > 100 || /[\x00-\x1f]/.test(name) || !email || !isEmail(email)) {
        return res.status(400).json({error:'Enter your name and a valid email address.'})
    }
    const resumeUrl = resumeLink(req.body.resumeUrl?.trim())
    if (!resumeUrl) return res.status(400).json({error:'Enter an HTTPS file link from Google Drive, Google Docs, OneDrive or Dropbox.'})
    try {
        // Wait for the unique email index even on the first cold start.
        await Application.init()
        await Application.create({name, email, resumeUrl})
    } catch (error) {
        if (error.code !== 11000) return next(error)
    }
    // Identical responses keep the applicant list private.
    res.status(200).json({ok:true})
})

router.get('/', admin, async (req,res,next) => {
    const query = (req.query.q || '').trim()
    if (query.length > 100) return res.sendStatus(400)
    const literal = new RegExp(query.replace(/[.*+?^$\{\}()|[\]\\]/g, '\\$&'), 'i')
    const filter = query ? {$or:[{name:literal},{email:literal}]} : {}
    const page = Number(req.query.page || 1)
    if (!Number.isSafeInteger(page) || page < 1 || page > 100000) return res.sendStatus(400)
    try {
        const rows = await Application.find(filter).select('name email createdAt resumeUrl')
            .sort({_id:-1}).skip((page-1)*20).limit(21).lean()
        res.json({applications:rows.slice(0,20).map(row=>({...row,resumeUrl:resumeLink(row.resumeUrl)})), more:rows.length > 20})
    } catch (error) { next(error) }
})

router.get('/:id/resume', admin, async (req,res,next) => {
    if (!/^[a-f0-9]{24}$/i.test(req.params.id)) return res.sendStatus(404)
    try {
        const record = await Application.findById(req.params.id).select('resume')
        if (!record?.resume) return res.sendStatus(404)
        res.set('Content-Security-Policy', "default-src 'none'; sandbox")
        res.attachment('resume-' + record.id + '.pdf').send(record.resume)
    } catch (error) { next(error) }
})

// Both single and bulk actions require an explicit, bounded selection.
router.delete('/', admin, async (req,res,next)=>{
    const ids = req.body?.ids
    if (!Array.isArray(ids) || !ids.length || ids.length > 20 ||
        !ids.every(id=>typeof id === 'string' && /^[a-f0-9]{24}$/.test(id)) ||
        new Set(ids).size !== ids.length) {
        return res.status(400).json({error:'Select up to 20 applications.'})
    }
    try {
        const result = await Application.deleteMany({_id:{$in:ids}})
        res.json({deleted:result.deletedCount})
    } catch (error) { next(error) }
})

module.exports = router
