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
    comparison: {
        type: new mongoose.Schema({
            title: {type:String, required:true, maxlength:80},
            leftLabel: {type:String, required:true, maxlength:24},
            rightLabel: {type:String, required:true, maxlength:24},
            left: {type:String, required:true},
            right: {type:String, required:true}
        }, {_id:false}), default:undefined
    },
    stagePhotos: { type: [String], default: [] },
    photoServices: [{
        _id: false,
        url: { type: String, required: true },
        service: { type: String, enum: ['Construction', 'Interiors'], required: true },
    }],
    tourURL: { type: String, default: '' },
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
