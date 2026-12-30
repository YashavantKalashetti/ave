const router = require('express').Router()
const {isEmail} = require('validator')
const admin = require('../middlewares/adminAuthentication')
const upload = require('../services/Multer')
const uploadPhoto = require('../services/Cloudinary')
const cleanup = require('../services/cleanupImages')
const Section = require('../models/aboutSection')
const {ObjectId} = require('mongoose').Types
const originals = ['mahesh','sachin']
const memberKey = key=>originals.includes(key) || /^[a-f0-9]{24}$/.test(key)

router.get('/',async(req,res,next)=>{
    try {
        const sections = await Section.find({}).sort({_id:1}).lean()
        res.json({sections})
    } catch(error) {next(error)}
})

function validate(key,body) {
    const limits = key==='heading' ? {heading:100} :
        {fullName:100,role:120,roleDescription:6000,email:254,instagramURL:256}
    const data = {}
    for (const [field,max] of Object.entries(limits)) {
        if (typeof body[field]!=='string') return
        const text = body[field].trim()
        if (text.length>max || (!text && !['email','instagramURL'].includes(field))) return
        data[field]=text
    }
    if (data.email && !isEmail(data.email)) return
    if (data.instagramURL && !/^https:\/\/(www\.)?instagram\.com\/[a-z0-9._]{1,30}\/?$/i.test(data.instagramURL)) return
    return data
}

router.post('/',admin,upload.single('photo'),saveSection)
router.patch('/:key',admin,upload.single('photo'),saveSection)

async function saveSection(req,res,next) {
    const creating=req.method==='POST'
    const key=creating ? new ObjectId().toString() : req.params.key
    if (creating && !req.file) return res.status(400).json({error:'Choose a profile photo.'})
    const revision=Number(req.body?.revision)
    if ((!memberKey(key) && key!=='heading') || !Number.isSafeInteger(revision) || revision<0 ||
        (key==='heading' && req.file)) return res.sendStatus(400)
    if (req.file && (req.file.size>4*1024*1024 || !['image/jpeg','image/png','image/webp'].includes(req.file.mimetype))) {
        return res.status(400).json({error:'Choose a JPEG, PNG or WebP up to 4 MB.'})
    }
    const changes=validate(key,req.body)
    if (!changes) return res.status(400).json({error:'Check your text, email and Instagram profile URL.'})
    let saved
    const conflict=()=>res.status(409).json({error:'This section changed. Refresh before editing again.'})
    try {
        const previous=await Section.findById(key).lean()
        if (previous?.removed || (!creating && !previous && !originals.includes(key) && key!=='heading')) return conflict()
        if ((previous?.revision ?? 0)!==revision) return conflict()
        if (req.file) {
            const asset=await uploadPhoto(req.file.path)
            if (!asset?.secure_url) return res.status(502).json({error:'Photo upload failed. Your previous photo is unchanged.'})
            changes.profileImageURL=asset.secure_url
        }
        saved=await Section.findOneAndUpdate({_id:key,revision},
            {$set:changes,$inc:{revision:1}},{upsert:!previous,returnDocument:'after'})
        if (!saved) {
            if (changes.profileImageURL) await cleanup([changes.profileImageURL])
            return conflict()
        }
        const result=changes.profileImageURL && previous?.profileImageURL ?
            await cleanup([previous.profileImageURL]) : {}
        res.json({section:saved,...result})
    } catch(error) {
        if (!saved && changes.profileImageURL) await cleanup([changes.profileImageURL])
        if (error.code===11000) return conflict()
        next(error)
    }
}

router.delete('/:key',admin,async(req,res,next)=>{
    const key=req.params.key
    const revision=req.body?.revision
    if (!memberKey(key) || !Number.isSafeInteger(revision) || revision<0) return res.sendStatus(400)
    const conflict=()=>res.status(409).json({error:'Profile changed. Refresh before deleting.'})
    try {
        const filter={_id:key,revision,removed:{$ne:true}}
        // A bundled profile needs a marker so it cannot reappear on reload.
        const previous=originals.includes(key)
            ? await Section.findOneAndReplace(filter,{_id:key,revision:revision+1,removed:true},
                {upsert:revision===0,returnDocument:'before'})
            : await Section.findOneAndDelete(filter)
        if (!previous && !(originals.includes(key) && revision===0)) return conflict()
        const result=previous?.profileImageURL ? await cleanup([previous.profileImageURL]) : {}
        res.json({removed:key,...result})
    } catch(error) {
        if (error.code===11000) return conflict()
        next(error)
    }
})

module.exports=router
