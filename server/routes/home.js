require('dotenv').config()

const { Router } = require('express')
const Admin = require('../models/admin')
const bcrypt = require('bcrypt')
const { isEmail } = require('validator')
const { signAdminToken, setSession, clearSession, verifyAdminToken } = require('../services/jwtAuth')

const adminAuthentication = require('../middlewares/adminAuthentication')
const router = Router()
router.use((req,res,next)=>{
    if (req.method === 'POST' && (!req.is('application/json') || req.get('sec-fetch-site') === 'cross-site')) {
        return res.status(403).json({error:'Invalid sign-in request.'})
    }
    next()
})
router.get('/session',adminAuthentication,(req,res)=>{
    res.json({email:req.admin.email,isAdmin:true,csrf:req.csrf})
})
router.post('/logout',adminAuthentication,(req,res)=>{
    clearSession(res)
    res.status(204).end()
})
const loginLimit = require('../middlewares/rateLimit').login


router.post('/admin-signin', loginLimit, async (req,res,next)=>{
    const { email, password } = req.body || {}
    const reject = () => res.status(401).json({error:'Invalid email or password.'})
    if (typeof email !== 'string' || !isEmail(email.trim()) ||
        typeof password !== 'string' || !password || password.length > 1024) return reject()
    try {
        const user = await Admin.findOne({email:email.trim().toLowerCase()})
        if (!user || !await bcrypt.compare(password,user.password)) return reject()
        const token = signAdminToken(user)
        setSession(res,token)
        return res.json({email:user.email,csrf:verifyAdminToken(token).csrf,isAdmin:true})
    } catch (err) { next(err) }
})

router.post('/admin-signup',loginLimit, async (req,res)=>{
    let { fullName, email, password, role, roleDescription, adminKey, instagramURL } = req.body;



    if(!process.env.ADMIN_KEY || adminKey !== process.env.ADMIN_KEY ){
        return res.status(401).json({
            error : "Wrong Admin Key"
        })
    }

    try {

        await Admin.create({
            fullName,
            email,
            password,
            role,
            description: roleDescription,
            instagramURL
        });

    } catch (err) {
        const {email, password} = handelError(err)
        return res.status(400).json({error: email? email : password})
    }

    return res.status(201).json({msg: "Account has been created sucessfully"})

})

const handelError = (err)=>{


    let errors = {email: '', password: ''}

    if(err.code === 11000){
        errors.email = "User with this email already exists."
        return errors;
    }

    if(err.message.includes('User validation failed')){
        Object.values(err.errors).forEach(({properties})=>{
            errors[properties.path] = properties.message;
        });
    }
    return errors;
}

module.exports = router;
