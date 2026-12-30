const cloudinary = require('cloudinary').v2
const Project = require('../models/project')
const Testimonial = require('../models/testimonial')
const Partner = require('../models/partner')

// Only accept original, versioned image URLs produced by our uploader.
function imageId(url) {
    if (!url) return null
    const match = /^https?:\/\/res\.cloudinary\.com\/([^/]+)\/image\/upload\/v\d+\/([\w.-]+(?:\/[\w.-]+)*)\.[a-zA-Z0-9]+(?:[?#].*)?$/.exec(url)
    if (!match || !match[1] || match[1] !== cloudinary.config().cloud_name) return null
    return match[2].split('/').some(part => part === '.' || part === '..') ? null : match[2]
}

// Called only after the DB mutation succeeds. Compare IDs across HTTP/HTTPS
// and upload versions, and never destroy an asset if the reference check fails.
module.exports = async function cleanupImages(urls) {
    const ids = [...new Set(urls.map(imageId).filter(Boolean))]
    if (!ids.length) return {}
    try {
        const [projects, reviews, partners, team] = await Promise.all([
            Project.find({}, 'mainPicture images stagePhotos description').lean(),
            Testimonial.find({}, 'imageUrl').lean(),
            Partner.find({}, 'logo').lean(),
            require('../models/aboutSection').find({}, 'profileImageURL').lean()
        ])
        const used = new Set([
            ...projects.flatMap(p => [p.mainPicture, ...p.images, ...(p.stagePhotos || [])]),
            ...reviews.map(r => r.imageUrl), ...partners.map(p => p.logo), ...team.map(p => p.profileImageURL)
        ].map(imageId))
        const unused = ids.filter(id => !used.has(id) && !projects.some(p => p.description?.includes('/'+id+'.')))
        const failed = []
        for (let i=0; i<unused.length; i+=6) {
            await Promise.all(unused.slice(i,i+6).map(async id => {
                try {
                    const response = await cloudinary.uploader.destroy(id, {resource_type:'image', invalidate:true})
                    if (['ok','not found'].includes(response.result)) return
                } catch { /* report failures without logging credentials */ }
                failed.push(id)
            }))
        }
        if (!failed.length) return {}
        console.warn('Cloudinary image deletion failed', failed)
    } catch {
        console.warn('Cloudinary reference check failed', ids)
    }
    return {cleanupWarning:'Changes saved, but Cloudinary cleanup was incomplete.'}
}
