const router = require('express').Router()
const {isEmail} = require('validator')
const admin = require('../middlewares/adminAuthentication')
const upload = require('../services/Multer')
const uploadPhoto = require('../services/Cloudinary')
const cleanup = require('../services/cleanupImages')
const Section = require('../models/aboutSection')
const keys = ['heading','mahesh','sachin']

router.get('/',async(req,res,next)=>{
    try {
        const sections = await Section.find({_id:{$in:keys}}).lean()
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

router.patch('/:key',admin,upload.single('photo'),async(req,res,next)=>{
    const key=req.params.key
    const revision=Number(req.body?.revision)
    if (!keys.includes(key) || !Number.isSafeInteger(revision) || revision<0 ||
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
})

module.exports=router
