const mongoose = require('mongoose')

// Public website copy only. Never update login accounts through this model.
module.exports = mongoose.model('AboutSection', new mongoose.Schema({
    _id: String,
    revision: Number,
    removed: Boolean,
    heading: String,
    fullName: String,
    role: String,
    roleDescription: String,
    instagramURL: String,
    email: String,
    profileImageURL: String
}, {versionKey:false}))
