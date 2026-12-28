const mongoose = require('mongoose')

const testimonialSchema = mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        default: '',
    },
    quote: {
        type: String,
        required: true,
    },
    mediaType: {
        type: String,
        enum: ['image', 'youtube'],
        required: true,
    },
    imageUrl: {
        type: String,
        default: '',
    },
    youtubeURL: {
        type: String,
        default: '',
    },
}, { timestamps: true })

const Testimonial = mongoose.model('Testimonial', testimonialSchema)

module.exports = Testimonial
