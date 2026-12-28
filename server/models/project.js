const mongoose = require('mongoose')


const projectSchema = mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    dimensions: {
        type: String,
        required: true
    },
    duration: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    mainPicture:{
        type: String,
        required: true
    },
    images: {
        type: [String],
    },
    videoURL:{
        type: String,
        default: ''
    },
    videoType: {
        type: String,
        enum: ['youtube', 'instagram'],
        default: 'youtube'
    },
    instagramURL: {
        type: String,
        default: ''
    },
    facebookURL: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['in_progress', 'completed'],
        default: 'in_progress'
    },
    featured: {
        type: Boolean,
        default: false
    },
    featuredOrder: {
        type: Number,
        default: 0
    }
}, { timestamps: true })

const Project  = mongoose.model('Project',projectSchema);

module.exports = Project