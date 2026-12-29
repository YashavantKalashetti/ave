const mongoose = require("mongoose")
const { randomBytes, createHmac } = require('crypto');

const { default: isEmail } = require("validator");

const userSchema = mongoose.Schema({
    fullName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: [true,"Please enter an Email id"],
        unique: true,
        lowercase: true
    },
    password:{
        type: String,
        required: true,
        minlength: [6, "Minimum password length is 6"]
    },
    salt: {
        type: String,
    },
    mobileNo: {
        type: Number
    }
}, {timestamps: true})

userSchema.pre("save",async function(){
    if (!this.isModified('password')) return

    const user = this;

    const salt = randomBytes(16).toString();

    this.password = createHmac('sha256',salt).update(user.password).digest('hex')
    this.salt = salt


})


const User = mongoose.model('User',userSchema);

module.exports = User;