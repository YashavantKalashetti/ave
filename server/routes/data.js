require('dotenv').config()
const express = require('express');
const adminAuthentication = require('../middlewares/adminAuthentication');
const Project = require('../models/project');
const { kuulaLink } = require('./tours')
const Quotation = require('../models/quotation');
const { isEmail } = require('validator');
const { default: mongoose } = require('mongoose');
const cleanupImages = require('../services/cleanupImages')
const uploadOnCloudinary = require('../services/Cloudinary');
const sendEmail = require('../services/NodeMailer');

const upload = require('../services/Multer');


const router = express.Router();

const validService = value => ['', 'Construction', 'Interiors'].includes(value)
function uploadLabels(body, count) {
    if (body.photoLabels === undefined) return Array(count).fill('')
    try {
        const labels = JSON.parse(body.photoLabels)
        return Array.isArray(labels) && labels.length === count && labels.every(validService) ? labels : null
    } catch { return null }
}

router.patch('/photo-service/:id', adminAuthentication, async (req,res) => {
    const { url, service } = req.body || {}
    if (!mongoose.isObjectIdOrHexString(req.params.id) || typeof url !== 'string' || !url || !validService(service)) {
        return res.status(400).json({error:'Choose a project photo and a valid service.'})
    }
    try {
        const saved = await Project.findOneAndUpdate(
            { _id:req.params.id, $or:[{mainPicture:url},{images:url}] },
            [{ $set:{ photoServices:{ $concatArrays:[
                { $filter:{input:{$ifNull:['$photoServices',[]]},cond:{$ne:['$$this.url',{$literal:url}]}} },
                { $literal:service ? [{url,service}] : [] }
            ] } } }], {new:true}
        ).select('photoServices')
        if (!saved) return res.status(404).json({error:'Photo does not belong to this project.'})
        return res.json({photoServices:saved.photoServices})
    } catch { return res.status(500).json({error:'Unable to save photo category.'}) }
})

const { notifyAdmins, buildClientReply } = require('../services/enquiryNotifications')

router.post('/quotation',require('../middlewares/rateLimit').enquiries,async (req,res)=>{
    const { name, email, mobileNo, location, dimensions, requirements } = req.body || {}

    if (![name,location,dimensions,requirements].every(v=>typeof v==='string' && v.trim()) ||
        !/^\+?[0-9 ()-]+$/.test(mobileNo || '') || !/^\d{7,15}$/.test(mobileNo.replace(/\D/g,''))) {
        return res.status(400).json({error:'Complete all fields and enter a valid phone number.'})
    }
    if(typeof email !== "string" || !isEmail(email.trim())){
        return res.status(400).json({error : "Enter a valid Email"})
    }

    try {
        const quotation = await Quotation.create({
            name:name.trim(), email:email.trim(), mobileNo:mobileNo.replace(/\D/g,''), location:location.trim(),
            dimensions:dimensions.trim(), requirements:requirements.trim(),
        })

        await notifyAdmins(quotation).catch(err => console.error('Admin notification failed', quotation.id, err.code || err.name))

        return res.status(201).json({ msg: "Thank you! We'll contact you within 24 hours.", quotationId: quotation._id })
    } catch (error) {
        return res.status(400).json({error : "All the fields should be filled correctly"})
    }

})

router.get('/quotation', adminAuthentication, async (req,res)=>{
    try {
        const quotations = await Quotation.find()

        return res.status(200).json({quotations})

    } catch (error) {
        return res.status(500).json({error : "Server is Busy at this moment"})
    }
})

router.get('/quotation/:id', adminAuthentication, async (req,res)=>{
    try {
        const id = req.params.id

        if(!mongoose.Types.ObjectId.isValid(id)){
            return res.status(500).json({error : "No such Quotation exists. You have been navigated some Where else"})
        }
        
        const quotations = await Quotation.find({ _id: id }).limit(1)
        

        return res.status(200).json({quotations})

    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

// Mark quotation as completed
router.patch('/quotation-status/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params
    const { status } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid quotation ID' })
    }
    if (!['pending', 'completed'].includes(status)) {
        return res.status(400).json({ error: 'Status must be pending or completed' })
    }

    try {
        const quotation = await Quotation.findByIdAndUpdate(id, { status }, { new: true })
        if (!quotation) return res.status(404).json({ error: 'Quotation not found' })
        return res.status(200).json({ msg: 'Status updated', status: quotation.status })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

// Delete a quotation
router.delete('/quotation/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid quotation ID' })
    }

    try {
        const deleted = await Quotation.findByIdAndDelete(id)
        if (!deleted) return res.status(404).json({ error: 'Quotation not found' })
        return res.status(200).json({ msg: 'Quotation deleted successfully' })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

// Reply attachments are private and only held in memory for this request.
const multer = require('multer')
const safeAttachment = require('../services/safeAttachment')
const maxReplyBytes = 15 * 1024 * 1024
const receiveReply = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxReplyBytes + 1, files: 10 }
}).array('selectedFile', 10)

function parseReply(req, res, next) {
    receiveReply(req, res, error => {
        if (error?.code === 'LIMIT_FILE_COUNT') {
            return res.status(413).json({ error: 'Attach up to 10 files.' })
        }
        if (error?.code === 'LIMIT_FILE_SIZE' || req.files?.reduce((sum, file) => sum + file.size, 0) > maxReplyBytes) {
            return res.status(413).json({ error: 'Attachments must total 15 MB or less.' })
        }
        if (!error && req.files?.some(file => !safeAttachment(file))) {
            return res.status(400).json({error:'Use a valid PDF, image, Word, Excel, PowerPoint, text or CSV attachment.'})
        }
        if (!error) return next()
        return res.status(400).json({ error: 'Unable to read reply or attachment.' })
    })
}

router.post('/quotation/:id', adminAuthentication, parseReply, async (req, res) => {
    const { replyMessage } = req.body
    if (typeof replyMessage !== 'string' || !replyMessage.trim()) {
        return res.status(400).json({ error: 'Enter a reply message.' })
    }
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({ error: 'Invalid enquiry ID.' })
    }
    let quotation
    try {
        quotation = await Quotation.findById(req.params.id)
    } catch {
        return res.status(500).json({ error: 'Unable to load the enquiry.' })
    }
    if (!quotation) return res.status(404).json({ error: 'Enquiry not found.' })
    if (!quotation.email || !isEmail(quotation.email)) {
        return res.status(400).json({ error: 'This enquiry has no valid customer email.' })
    }

    try {
        await sendEmail({
            from: { name: 'AVE Construction and Interiors', address: process.env.EMAIL_NODEMAILER },
            to: { address: quotation.email },
            subject: 'Regarding your enquiry — AVE Construction and Interiors',
            ...buildClientReply(replyMessage, req.files)
        })
    } catch (error) {
        console.error('Enquiry reply failed', quotation.id, error.code || error.name)
        return res.status(502).json({ error: 'Gmail did not confirm the reply. Check Sent before retrying.' })
    }

    try {
        const updated = await Quotation.findByIdAndUpdate(quotation.id, { status: 'completed' })
        if (updated) return res.json({ msg: 'Reply sent and enquiry marked completed.' })
    } catch (error) {
        console.error('Enquiry status update failed', quotation.id, error.name)
    }
    return res.json({ warning: 'Reply sent, but status was not updated. Do not resend.' })
})

router.get('/',async(req,res)=>{
    // write code to get all the projects from the database
    try {
        const projects = await Project.find().sort({ createdAt: -1 })
        if(!projects){
            return res.status(400).json({error: "No projects are registered Till now"})
        }
        return res.status(200).json({ projects: projects })
    } catch (error) {
        return res.status(404).json({error: "No such project exists"})
    }

})

// Must be defined BEFORE /:id to avoid being swallowed by the dynamic route
router.get('/featured', async (req, res) => {
    try {
        const projects = await Project.find({ featured: true }).sort({ featuredOrder: 1 })
        return res.status(200).json({ projects })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.get('/:id',async(req,res)=>{

    try {

        if(!mongoose.Types.ObjectId.isValid(req.params.id)){
            return res.status(500).json({error : "No such Projets exists. You have been navigated some Where else"})
        }

        const project = await Project.findOne({_id: req.params.id})

        if(!project){
            return res.status(400).json({error: "No such project exists"})
        }


        return res.status(200).json({ project: project , msg:"you got"})
    } catch (error) {


        return res.status(404).json({error : "No such Project exists"})
    }
    
})

router.post('/newProject', adminAuthentication, upload.fields([
    {
        name: "mainPicture",
        maxCount: 1
    },
    {
        name: "extraImage",
        maxCount: 50
    }
]), async (req, res) => {
    const {
        name,
        location,
        dimensions,
        duration,
        description,
        videoURL,
        videoType,
        instagramURL,
        facebookURL,
        status,
    } = req.body

    try {
        if (!name?.trim()) {
            return res.status(400).json({ error: 'Project name is required' })
        }
        if (!location?.trim()) {
            return res.status(400).json({ error: 'Location is required' })
        }
        if (!dimensions?.trim()) {
            return res.status(400).json({ error: 'Dimensions are required' })
        }
        if (!description?.trim() || description.trim() === '<p><br></p>' || description.trim() === '<p></p>') {
            return res.status(400).json({ error: 'Project description is required' })
        }

        const durationNum = Number(duration)
        if (!duration || Number.isNaN(durationNum) || durationNum <= 0) {
            return res.status(400).json({ error: 'Duration must be a valid number greater than 0' })
        }

        if (!req.files?.mainPicture?.[0]) {
            return res.status(400).json({ error: 'Main picture is required' })
        }

        const tourURL = req.body.tourURL ? kuulaLink(req.body.tourURL) : ''
        if (tourURL === null) return res.status(400).json({error:'Use a public Kuula post or share link.'})
        const galleryFiles = req.files?.extraImage || []
        let comparison
        if (req.body.comparison !== undefined) {
            try { comparison = JSON.parse(req.body.comparison) } catch { return res.sendStatus(400) }
            if (!validComparison(comparison) || ![comparison.left,comparison.right].every(i=>
                Number.isInteger(i) && i>=0 && i<=galleryFiles.length)) return res.sendStatus(400)
        }
        const labels = uploadLabels(req.body, galleryFiles.length)
        if (!labels || !validService(req.body.mainService ?? '')) return res.status(400).json({error:'Invalid photo categories.'})
        const mainPicture = await uploadOnCloudinary(req.files.mainPicture[0].path)
        if (!mainPicture?.url) {
            return res.status(500).json({ error: 'Main picture upload failed. Check Cloudinary settings.' })
        }

        const photoServices = req.body.mainService ? [{url:mainPicture.url,service:req.body.mainService}] : []
        const galleryUrls = []
        const byIndex = [mainPicture.url]

        for (const [index,file] of galleryFiles.entries()) {
            const uploaded = await uploadOnCloudinary(file.path)
            if (uploaded?.url) {
                byIndex[index+1] = uploaded.url
                galleryUrls.push(uploaded.url)
                if (labels[index]) photoServices.push({url:uploaded.url,service:labels[index]})
            }
        }

        if (comparison) {
            comparison.left = byIndex[comparison.left]
            comparison.right = byIndex[comparison.right]
            if (!comparison.left || !comparison.right) {
                await cleanupImages([mainPicture.url,...galleryUrls])
                return res.status(400).json({error:'Comparison image upload failed. Please retry.'})
            }
        }
        const project = await Project.create({
            comparison,
            name: name.trim(),
            location: location.trim(),
            dimensions: dimensions.trim(),
            duration: durationNum,
            description: description.trim(),
            videoURL: videoURL || '',
            tourURL,
            videoType: videoType || 'youtube',
            instagramURL: instagramURL || '',
            facebookURL: facebookURL || '',
            status: status || 'in_progress',
            mainPicture: mainPicture.url,
            images: galleryUrls,
            photoServices,
        })

        return res.status(201).json({
            msg: `Project created successfully${galleryUrls.length ? ` with ${galleryUrls.length} gallery image(s)` : ''}`,
            projectId: project._id,
        })

    } catch (error) {

        if (error.name === 'ValidationError') {
            const message = Object.values(error.errors).map((err) => err.message).join(', ')
            return res.status(400).json({ error: message })
        }
        return res.status(400).json({ error: error.message || 'Failed to create project' })
    }

})


// Update Facebook URL
router.patch('/update-facebook/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params
    const { facebookURL } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid project ID' })
    }

    try {
        const project = await Project.findByIdAndUpdate(id, { facebookURL: facebookURL || '' }, { new: true })
        if (!project) return res.status(404).json({ error: 'Project not found' })
        return res.status(200).json({ msg: 'Facebook URL updated', facebookURL: project.facebookURL })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

// Update Instagram URL
router.patch('/update-instagram/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params
    const { instagramURL } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid project ID' })
    }

    try {
        const project = await Project.findByIdAndUpdate(id, { instagramURL: instagramURL || '' }, { new: true })
        if (!project) return res.status(404).json({ error: 'Project not found' })
        return res.status(200).json({ msg: 'Instagram URL updated', instagramURL: project.instagramURL })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

// Update project description
router.patch('/update-description/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params
    const { description } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid project ID' })
    }
    if (!description) {
        return res.status(400).json({ error: 'Description is required' })
    }

    try {
        const project = await Project.findByIdAndUpdate(id, { description }, { new: true })
        if (!project) return res.status(404).json({ error: 'Project not found' })
        return res.status(200).json({ msg: 'Description updated successfully' })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

// Replace main picture
router.patch('/update-main-picture/:id', adminAuthentication, upload.single('mainPicture'), async (req, res) => {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid project ID' })
    }
    if (!req.file) {
        return res.status(400).json({ error: 'No image file provided' })
    }

    try {
        const project = await Project.findById(id)
        if (!project) return res.status(404).json({ error: 'Project not found' })

        const uploaded = await uploadOnCloudinary(req.file.path)
        if (!uploaded?.url) return res.status(500).json({ error: 'Image upload failed' })

        const previousPicture = project.mainPicture
        const labels = project.photoServices.filter(item => item.url !== previousPicture)
        if (req.body.mainService) {
            if (!validService(req.body.mainService)) return res.status(400).json({error:'Invalid photo category.'})
            labels.push({url:uploaded.url,service:req.body.mainService})
        }
        project.photoServices = labels
        if ([project.comparison?.left,project.comparison?.right].includes(previousPicture)) project.comparison=null
        project.mainPicture = uploaded.url
        await project.save()

        return res.status(200).json({ msg: 'Main picture updated', ...await cleanupImages([previousPicture]), mainPicture: project.mainPicture, photoServices:project.photoServices })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

// Update core project details
router.patch('/update-project/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params
    const { name, location, dimensions, duration, status } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid project ID' })
    }

    try {
        const updates = {}

        if (name !== undefined) {
            if (!String(name).trim()) return res.status(400).json({ error: 'Project name is required' })
            updates.name = String(name).trim()
        }
        if (location !== undefined) {
            if (!String(location).trim()) return res.status(400).json({ error: 'Location is required' })
            updates.location = String(location).trim()
        }
        if (dimensions !== undefined) {
            if (!String(dimensions).trim()) return res.status(400).json({ error: 'Dimensions are required' })
            updates.dimensions = String(dimensions).trim()
        }
        if (duration !== undefined) {
            const durationNum = Number(duration)
            if (Number.isNaN(durationNum) || durationNum <= 0) {
                return res.status(400).json({ error: 'Duration must be a valid number greater than 0' })
            }
            updates.duration = durationNum
        }
        if (status !== undefined) {
            if (!['in_progress', 'completed'].includes(status)) {
                return res.status(400).json({ error: 'Status must be in_progress or completed' })
            }
            updates.status = status
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: 'No valid fields to update' })
        }

        const project = await Project.findByIdAndUpdate(id, updates, { new: true })
        if (!project) return res.status(404).json({ error: 'Project not found' })

        return res.status(200).json({ msg: 'Project updated successfully', project })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

// Update project status
router.patch('/update-status/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params
    const { status } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid project ID' })
    }
    if (!['in_progress', 'completed'].includes(status)) {
        return res.status(400).json({ error: 'Status must be in_progress or completed' })
    }

    try {
        const project = await Project.findByIdAndUpdate(id, { status }, { new: true })
        if (!project) return res.status(404).json({ error: 'Project not found' })
        return res.status(200).json({ msg: 'Status updated successfully', status: project.status })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

// Update project video URL + type
router.patch('/update-video/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params
    const { videoURL, videoType } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid project ID' })
    }
    if (!videoURL) {
        return res.status(400).json({ error: 'Video URL is required' })
    }

    try {
        const project = await Project.findByIdAndUpdate(id, { videoURL, videoType: videoType || 'youtube' }, { new: true })
        if (!project) return res.status(404).json({ error: 'Project not found' })
        return res.status(200).json({ msg: 'Video updated successfully', videoURL: project.videoURL, videoType: project.videoType })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

function validComparison(c) {
    return c && typeof c==='object' && Object.keys(c).length===5 && c.left!==c.right &&
        ['title','leftLabel','rightLabel'].every(k=>typeof c[k]==='string' && c[k].trim() &&
            c[k].length <= (k==='title'?80:24))
}

router.patch('/comparison/:id',adminAuthentication,async (req,res,next)=>{
    const c = req.body?.comparison
    const query = {_id:req.params.id}
    if (!mongoose.isObjectIdOrHexString(query._id)) return res.sendStatus(400)
    if (c !== null) {
        if (!validComparison(c) || ![c.left,c.right].every(v=>typeof v==='string' && v.length>0)) {
            return res.status(400).json({error:'Choose two different photos and complete the labels.'})
        }
        query.$and = [c.left,c.right].map(url=>({$or:[{mainPicture:url},{images:url}]}))
    }
    try {
        const saved = await Project.findOneAndUpdate(query,{$set:{comparison:c}},
            {returnDocument:'after',runValidators:true}).select('comparison')
        if (!saved) return res.status(409).json({error:'Project or photos changed. Refresh and try again.'})
        res.json({comparison:saved.comparison})
    } catch(error) {next(error)}
})

// Reorder project gallery images
router.patch('/stage-photos/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params
    const photos = req.body?.stagePhotos
    if (!mongoose.isObjectIdOrHexString(id) || !Array.isArray(photos) || photos.length !== 5 ||
        photos.some(photo => typeof photo !== 'string')) {
        return res.status(400).json({ error: 'Expected five gallery photo selections.' })
    }
    const selected = photos.filter(Boolean)
    if (new Set(selected).size !== selected.length) {
        return res.status(400).json({ error: 'Choose a different photo for each stage.' })
    }
    try {
        const query = { _id: id }
        if (selected.length) query.images = { $all: selected }
        const saved = await Project.findOneAndUpdate(query, { $set: { stagePhotos: photos } },
            { new: true, runValidators: true }).select('stagePhotos')
        if (!saved) return res.status(400).json({ error: 'Refresh the project and select photos from its gallery.' })
        return res.json({ stagePhotos: saved.stagePhotos })
    } catch {
        return res.status(500).json({ error: 'Could not save project stages.' })
    }
})

router.patch('/reorder-images/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params
    const { images } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid project ID' })
    }
    if (!Array.isArray(images)) {
        return res.status(400).json({ error: 'Images array is required' })
    }

    try {
        const project = await Project.findById(id)
        if (!project) return res.status(404).json({ error: 'Project not found' })

        const existingSet = new Set(project.images)
        const sameImages = images.length === project.images.length
            && images.every((url) => existingSet.has(url))

        if (!sameImages) {
            return res.status(400).json({ error: 'Image order must include the same project images' })
        }

        project.images = images
        await project.save()

        return res.status(200).json({ msg: 'Image order updated', images: project.images })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

// Delete a specific image from project
router.delete('/delete-image/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params
    const { imageUrl } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid project ID' })
    }
    if (typeof imageUrl !== 'string' || !imageUrl) {
        return res.status(400).json({ error: 'Image URL is required' })
    }

    try {
        const match = { $literal: imageUrl }
        const updated = await Project.findOneAndUpdate({ _id:id, images:imageUrl }, [{ $set: {
            images: { $filter: { input: '$images', cond: { $ne: ['$$this', match] } } },
            photoServices: { $filter: { input: { $ifNull: ['$photoServices', []] }, cond: { $ne: ['$$this.url', match] } } },
            comparison: { $cond: [{$in:[match,['$comparison.left','$comparison.right']]},null,'$comparison'] },
            stagePhotos: { $map: { input: { $ifNull: ['$stagePhotos', []] },
                in: { $cond: [{ $eq: ['$$this', match] }, '', '$$this'] } } }
        } }], { new: true, updatePipeline: true })
        if (!updated) return res.status(404).json({ error: 'Project not found' })
        return res.status(200).json({ msg: 'Image deleted successfully', ...await cleanupImages([imageUrl]), images: updated.images })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.post('/add-photos/:id', adminAuthentication, upload.array('file', 50), async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid project ID' })
    }

    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No images provided' })
    }

    try {
        const project = await Project.findOne({ _id: req.params.id })
        if (!project) {
            return res.status(404).json({ error: 'Project not found' })
        }

        const labels = uploadLabels(req.body, req.files.length)
        if (!labels) return res.status(400).json({error:'Invalid photo categories.'})
        const uploadedUrls = [];
        for (const [index,file] of req.files.entries()) {
            const globalLink = await uploadOnCloudinary(file.path);
            if (globalLink?.url) {
                project.images.push(globalLink.url);
                if (labels[index]) project.photoServices.push({url:globalLink.url,service:labels[index]})
                uploadedUrls.push(globalLink.url);
            }
        }

        if (uploadedUrls.length === 0) {
            return res.status(500).json({ error: 'Image upload failed' })
        }

        await project.save();

        return res.status(200).json({
            msg: `${uploadedUrls.length} photo(s) added successfully`,
            count: uploadedUrls.length,
            images: project.images,
        })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})


// PATCH /feature/:id  — admin sets/unsets featured + order
router.patch('/feature/:id', adminAuthentication, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: 'Invalid project ID' })
    }
    try {
        const { featured, featuredOrder } = req.body
        const project = await Project.findByIdAndUpdate(
            req.params.id,
            { featured: !!featured, featuredOrder: Number(featuredOrder) || 0 },
            { new: true }
        )
        if (!project) return res.status(404).json({ error: 'Project not found' })
        return res.status(200).json({ msg: 'Feature updated', project })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

router.delete('/project/:id', adminAuthentication, async (req, res) => {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid project ID' })
    }

    try {
        const project = await Project.findByIdAndDelete(id)
        if (!project) return res.status(404).json({ error: 'Project not found' })
        return res.status(200).json({ msg: 'Project deleted successfully', ...await cleanupImages([project.mainPicture, ...project.images, ...project.stagePhotos]) })
    } catch (error) {
        return res.status(500).json({ error: 'Unable to process request.' })
    }
})

module.exports = router
