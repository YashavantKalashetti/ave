require('dotenv').config()
const cloudinary = require('cloudinary').v2;


cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
})

const uploadOnCloudinary = async (filename)=>{
    try {
        if(!filename) return null

        const response = await cloudinary.uploader.upload(filename, {
            resource_type: "image"
        })
        return response
    } catch (error) {
        console.error("Media upload failed")
        return null
    }
}

module.exports = uploadOnCloudinary