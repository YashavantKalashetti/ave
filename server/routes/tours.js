const router = require('express').Router()
const mongoose = require('mongoose')
const admin = require('../middlewares/adminAuthentication')
const Project = require('../models/project')

function kuulaLink(input) {
    if (typeof input !== 'string' || input.length > 2048) return null
    const match = input.trim().match(/^https:\/\/(?:www\.)?kuula\.co\/(?:post|share)\/((?:[a-zA-Z0-9]+\/)?collection\/[a-zA-Z0-9]+|[a-zA-Z0-9]+)\/?(?:[?#].*)?$/)
    return match && match[1] !== 'collection' ? 'https://kuula.co/share/' + match[1] : null
}

const Tour = mongoose.model('StandaloneTour',new mongoose.Schema({
    title: { type:String, required:true, maxlength:100 },
    kind: { type:String, enum:['Demo','Render'], required:true },
    url: { type:String, required:true }
},{timestamps:true}))

router.get('/',async (req,res)=>{
    try {
        const tours = await Tour.find().sort({createdAt:-1}).select('title kind url')
        res.json({tours})
    } catch { res.status(500).json({error:'Could not load tours.'}) }
})

router.patch('/project/:id',admin,async (req,res)=>{
    const url = req.body?.url === '' ? '' : kuulaLink(req.body?.url)
    if (url === null || !mongoose.isObjectIdOrHexString(req.params.id)) return res.status(400).json({error:'Invalid project or Kuula link.'})
    try {
        const project = await Project.findByIdAndUpdate(req.params.id,{$set:{tourURL:url}},{new:true}).select('tourURL')
        if (!project) return res.status(404).json({error:'Project not found.'})
        res.json({tourURL:project.tourURL})
    } catch { res.status(500).json({error:'Could not save the project tour.'}) }
})

async function save(req,res) {
    const {title,kind,url} = req.body || {}
    const link = kuulaLink(url)
    if (!link || !['Demo','Render'].includes(kind) || typeof title !== 'string' || !title.trim() || title.trim().length > 100 ||
        (req.params.id && !mongoose.isObjectIdOrHexString(req.params.id))) {
        return res.status(400).json({error:'Enter a title, type and public Kuula link.'})
    }
    const data = {title:title.trim(),kind,url:link}
    try {
        const tour = req.params.id
            ? await Tour.findByIdAndUpdate(req.params.id,{$set:data},{new:true,runValidators:true})
            : await Tour.create(data)
        if (!tour) return res.status(404).json({error:'Tour not found.'})
        res.status(req.params.id ? 200 : 201).json({tour})
    } catch { res.status(500).json({error:'Could not save tour.'}) }
}
router.post('/',admin,save)
router.patch('/:id',admin,save)
router.delete('/:id',admin,async (req,res)=>{
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(400).json({error:'Invalid tour.'})
    try {
        if (!await Tour.findByIdAndDelete(req.params.id)) return res.status(404).json({error:'Tour not found.'})
        res.json({removed:true})
    } catch { res.status(500).json({error:'Could not remove tour.'}) }
})
module.exports = {router,kuulaLink}
