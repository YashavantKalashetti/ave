const multer = require('multer')
const { imageSizeFromFile } = require('image-size/fromFile')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')

// Multer generates random filenames. Never use a client-supplied path.
const parser = multer({
    dest: path.join(os.tmpdir(), 'ave-uploads'),
    limits: { fileSize: 10 * 1024 * 1024, files: 51, fields: 100, parts: 151 }
})

function validated(parse) {
    return (req, res, next) => parse(req, res, async error => {
        if (error) return next(error)
        const files = req.file ? [req.file] : Object.values(req.files || {}).flat()
        // Clean up even when the route exits early, or the client disconnects.
        const cleanup = () => {
            for (const file of files) {
                fs.rm(file.path, {force:true}).catch(()=>console.warn('Temporary image cleanup failed'))
            }
        }
        if (res.destroyed) return cleanup()
        res.once('close', cleanup)
        try {
            for (const file of files) {
                const {type, width, height} = await imageSizeFromFile(file.path)
                if (!file.mimetype.startsWith('image/') || !type || type === 'svg' ||
                    !width || !height || width * height > 100000000) {
                    throw new Error('Invalid image')
                }
            }
        } catch {
            return res.status(400).json({error:'Please upload a valid raster image up to 100 megapixels.'})
        }
        if (!res.destroyed) next()
    })
}

module.exports = {
    single: name => validated(parser.single(name)),
    array: (name,count) => validated(parser.array(name,count)),
    fields: fields => validated(parser.fields(fields))
}
