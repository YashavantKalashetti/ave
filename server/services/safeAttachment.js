const {extname} = require('node:path')
const {imageSize} = require('image-size')

module.exports = function safeAttachment({originalname, buffer}) {
    if (!originalname || /[\x00-\x1f\\/\u202a-\u202e]/.test(originalname) || !buffer?.length) return false
    const ext = extname(originalname).slice(1).toLowerCase()
    if (ext === 'pdf') return buffer.subarray(0,5).toString() === '%PDF-'
    if (['txt','csv'].includes(ext)) return !buffer.includes(0)
    if (['docx','xlsx','pptx'].includes(ext)) {
        const dir = {docx:'word/',xlsx:'xl/',pptx:'ppt/'}[ext]
        return buffer.length >= 4 && buffer.readUInt16LE(0) === 0x4b50 && buffer.includes('[Content_Types].xml') &&
            buffer.includes(dir) && !buffer.includes('vbaProject.bin')
    }
    if (['doc','xls','ppt'].includes(ext)) return buffer.subarray(0,8).toString('hex') === 'd0cf11e0a1b11ae1'
    try {
        const type = imageSize(buffer).type
        return ['jpg','png','webp','gif','heif'].includes(type) &&
            type === ({jpeg:'jpg',heic:'heif',avif:'heif'}[ext] || ext)
    } catch { return false }
}
