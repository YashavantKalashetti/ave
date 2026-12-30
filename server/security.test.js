const test = require('node:test')
const assert = require('node:assert/strict')
process.env.MONGO_URL='mongodb://localhost/unused'
process.env.COOKIE_SIGNATURE=require('node:crypto').randomUUID()
process.env.NETLIFY='true'
delete process.env.NETLIFY_DEV
const app=require('./index')
const mongoose=require('mongoose')
const {handler}=require('./functions/api')
const {signAdminToken,verifyAdminToken}=require('./services/jwtAuth')

test('HTTP is rejected before database access',async()=>{
    const result=await handler({rawUrl:'http://example.test/api/data/',headers:{}},{})
    assert.equal(result.statusCode,403)
})
test('admin session lifetime',()=>{
    const admin=verifyAdminToken(signAdminToken({_id:'test'}))
    assert.equal(admin.exp-admin.iat,8*3600)
})
test('API protects private data and hides internal errors',async t=>{
    t.mock.method(mongoose.model('ApiRequestWindow'),'updateOne',async()=>({}))
    t.mock.method(require('./models/admin'),'findOne',async()=>{throw Error('private database detail')})
    const server=app.listen(0,'127.0.0.1')
    await require('node:events').once(server,'listening')
    t.after(()=>server.close())
    const base='http://127.0.0.1:'+server.address().port+'/api/'
    const post=(path,body)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body})
    const locked=await fetch(base+'data/quotation')
    assert.equal(locked.status,401)
    assert.equal(locked.headers.get('cache-control'),'private, no-store')
    assert.equal(locked.headers.get('x-powered-by'),null)
    assert.equal((await post('auth/get-otp','{}')).status,404)
    assert.equal((await post('auth/admin-signin','{')).status,400)
    assert.equal((await post('auth/admin-signin','{}')).status,401)
    const failure=await post('auth/admin-signin',JSON.stringify({email:'test@example.com',password:'test'}))
    assert.equal(failure.status,500)
    assert.doesNotMatch(await failure.text(),/private database detail/)
})

test('image uploads authenticate first and validate actual bytes without compression',async t=>{
    const express=require('express')
    const upload=require('./services/Multer')
    const fs=require('node:fs/promises')
    const probe=express()
    let savedPath
    probe.post('/image',upload.single('image'),async(req,res)=>{
        savedPath=req.file.path
        res.send(await fs.readFile(savedPath))
    })
    probe.use(app)
    t.mock.method(mongoose.model('ApiRequestWindow'),'updateOne',async()=>({}))
    const server=probe.listen(0,'127.0.0.1')
    await require('node:events').once(server,'listening')
    t.after(()=>server.close())
    const base='http://127.0.0.1:'+server.address().port
    function post(route,bytes) {
        const body=new FormData()
        body.append('image',new Blob([bytes],{type:'image/png'}),'original.png')
        return fetch(base+route,{method:'POST',body})
    }
    for (const route of ['/api/partners/','/api/testimonials/','/api/data/newProject']) {
        assert.equal((await post(route,'invalid')).status,401)
    }
    assert.equal((await post('/image','invalid')).status,400)
    const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')
    const response=await post('/image',bytes)
    assert.equal(response.status,200)
    assert.deepEqual(Buffer.from(await response.arrayBuffer()),bytes)
    assert.ok(!savedPath.includes('original.png'))
    for (let i=0;i<20 && require('node:fs').existsSync(savedPath);i++) await new Promise(resolve=>setTimeout(resolve,20))
    await assert.rejects(fs.access(savedPath),{code:'ENOENT'})
})

test('bcrypt accepts existing password hashes and rejects incorrect passwords',async()=>{
    const bcrypt=require('bcrypt')
    const hash=await bcrypt.hash('test-only',4)
    assert.ok(await bcrypt.compare('test-only',hash.replace('$2b$','$2a$')))
    assert.equal(await bcrypt.compare('incorrect',hash),false)
})

test('signup hashes the password and sign-in returns a usable session', async t=>{
    const Admin=require('./models/admin')
    let record
    t.mock.method(Admin.collection,'insertOne',async doc=>{record=doc;return {insertedId:doc._id}})
    const password='local-sample-password'
    await Admin.create({fullName:'Example',role:'ADMIN',description:'test',email:'test@example.com',password})
    assert.notEqual(record.password,password)
    t.mock.method(Admin.collection,'findOne',async()=>record)
    t.mock.method(mongoose.model('ApiRequestWindow'),'updateOne',async()=>({}))
    const server=app.listen(0,'127.0.0.1')
    await require('node:events').once(server,'listening')
    t.after(()=>server.close())
    const base='http://127.0.0.1:'+server.address().port+'/api/'
    const post=body=>fetch(base+'auth/admin-signin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
    assert.equal((await post({email:{$eq:record.email},password})).status,400)
    const result=await post({email:record.email,password})
    assert.equal(result.status,200)
    const data=await result.json()
    assert.ok(!data.token && data.csrf)
    const cookie=result.headers.get('set-cookie')
    for(const attr of ['HttpOnly','Secure','SameSite=Strict','Path=/']) assert.ok(cookie.includes(attr))
    const Cookie=cookie.split(';')[0]
    const headers={Cookie,'X-CSRF-Token':data.csrf,'Content-Type':'application/json'}
    const restored=await fetch(base+'auth/session',{headers:{Cookie}})
    assert.equal((await restored.json()).csrf,data.csrf)
    for(const invalid of ['', 'incorrect']){
        const rejected=await fetch(base+'auth/logout',{method:'POST',headers:{...headers,'X-CSRF-Token':invalid},body:'{}'})
        assert.equal(rejected.status,403)
    }
    const Project=require('./models/project')
    const id=new mongoose.Types.ObjectId()
    t.mock.method(Project.collection,'findOneAndUpdate',async(filter,update)=>{
        assert.ok(Array.isArray(update))
        assert.equal(filter.images,'old.jpg')
        return {_id:id,images:['new.jpg']}
    })
    const deletion=await fetch(base+'data/delete-image/'+id,{method:'DELETE',headers,body:JSON.stringify({imageUrl:'old.jpg'})})
    const logout=await fetch(base+'auth/logout',{method:'POST',headers,body:'{}'})
    assert.equal(logout.status,204)
    assert.match(logout.headers.get('set-cookie'),/Expires=.*1970/)
    assert.equal(deletion.status,200)
    assert.deepEqual((await deletion.json()).images,['new.jpg'])
})

test('login throttle is distinct and returns retry instructions',async t=>{
    t.mock.method(mongoose.model('ApiRequestWindow'),'updateOne',async(filter)=>{
        assert.ok(filter.$or[0]['hits.4'])
        throw Object.assign(new Error(),{code:11000})
    })
    const res={set(k,v){this[k]=v},status(n){this.code=n;return this},json(){}}
    await require('./middlewares/rateLimit').login({method:'POST',ip:'127.0.0.1'},res,()=>assert.fail())
    assert.equal(res.code,429)
    assert.equal(res['Retry-After'],'60')
})

test('reply files checked and MIME message generated without sending',async()=>{
    const safe=require('./services/safeAttachment')
    const pdf={originalname:'estimate.pdf',buffer:Buffer.from('%PDF-1.7\n%%EOF')}
    assert.ok(safe(pdf))
    assert.ok(!safe({...pdf,originalname:'payload.exe'}))
    assert.ok(!safe({...pdf,buffer:Buffer.from('plain text')}))
    const transport=require('nodemailer').createTransport({streamTransport:true,buffer:true})
    const reply=require('./services/enquiryNotifications').buildClientReply('Thank you',[pdf])
    const mail=await transport.sendMail({from:'admin@example.com',to:'test@example.com',...reply})
    assert.ok(mail.message.includes('estimate.pdf'))
    assert.ok(mail.message.includes('Thank you'))
})

test('Netlify HTTPS adapter serves public projects and enforces access for enquiries',async t=>{
    t.mock.method(mongoose,'connect',async()=>mongoose)
    t.mock.method(mongoose.model('ApiRequestWindow').collection,'updateOne',async()=>({matchedCount:1}))
    t.mock.method(require('./models/project').collection,'find',()=>({toArray:async()=>[]}))
    const request=path=>handler({
        rawUrl:'https://aveconstructionandinteriors.com'+path,
        path:'/.netlify/functions/api'+path.slice(4),httpMethod:'GET',
        headers:{host:'aveconstructionandinteriors.com','x-nf-client-connection-ip':'192.0.2.1'},
        requestContext:{identity:{sourceIp:'192.0.2.1'}}
    },{})
    const result=await request('/api/data/')
    assert.equal(result.statusCode,200)
    assert.deepEqual(JSON.parse(result.body).projects,[])
    assert.equal((await request('/api/data/quotation')).statusCode,401)
})

test('Netlify adapter sets and reads a secure cookie without disclosing the JWT',async t=>{
    t.mock.method(mongoose,'connect',async()=>mongoose)
    t.mock.method(mongoose.model('ApiRequestWindow'),'updateOne',async()=>({}))
    const email='session@example.com'
    const password='test-only'
    const user={_id:new mongoose.Types.ObjectId(),email,password:await require('bcrypt').hash(password,4)}
    t.mock.method(require('./models/admin').collection,'findOne',async()=>user)
    const request=(route,httpMethod,headers,body)=>handler({
        path:'/.netlify/functions/api/auth/'+route,httpMethod,
        rawUrl:'https://aveconstructionandinteriors.com/api/auth/'+route,
        headers:{host:'aveconstructionandinteriors.com','x-nf-client-connection-ip':'192.0.2.1','content-type':'application/json',...headers},
        body,requestContext:{identity:{sourceIp:'192.0.2.1'}}
    },{})
    const login=await request('admin-signin','POST',{},JSON.stringify({email,password}))
    assert.equal(login.statusCode,200)
    const setCookie=login.multiValueHeaders?.['set-cookie']?.[0] || login.headers['set-cookie']
    assert.match(setCookie,/^__Host-ave-admin=/)
    const cookie=setCookie.split(';')[0]
    const session=await request('session','GET',{cookie})
    assert.equal(session.statusCode,200)
    const data=JSON.parse(session.body)
    assert.equal(data.email,email)
    assert.equal(data.token,undefined)
    assert.ok(data.csrf)
    assert.equal((await request('logout','POST',{cookie},'{}')).statusCode,403)
    assert.equal((await request('logout','POST',{cookie,'x-csrf-token':data.csrf},'{}')).statusCode,204)
})

test('careers validates uploads, normalizes emails and restricts profiles and binary downloads', async t=>{
    const Application = require('./models/careerApplication')
    assert.ok(Application.schema.indexes().some(([fields,options])=>fields.email && options.unique))
    t.mock.method(mongoose,'connect',async()=>{})
    t.mock.method(mongoose.model('ApiRequestWindow'),'updateOne',async()=>({}))
    t.mock.method(Application,'init',async()=>{})
    let saved
    t.mock.method(Application,'create',async row=>{
        if (saved?.email===row.email) throw Object.assign(Error(),{code:11000})
        saved=new Application(row)
    })
    const path='/api/careers'
    const invoke=(suffix='',headers={},body)=>handler({
        rawUrl:'https://example.test'+path+suffix, path:path+suffix, httpMethod:body?'POST':'GET',
        headers,body:body?.toString('base64'),isBase64Encoded:!!body
    },{})
    const submit=async(email,pdf)=>{
        const form=new FormData()
        form.set('email',email)
        form.set('name','Alex')
        form.set('resume',new Blob([pdf],{type:'application/pdf'}),'resume.pdf')
        const request=new Request('https://example.test',{method:'POST',body:form})
        const buffer=Buffer.from(await request.arrayBuffer())
        return invoke('',{'content-type':request.headers.get('content-type'),'content-length':String(buffer.length)},buffer)
    }
    const bytes=Buffer.from('%PDF-1.7\nRésumé\n%%EOF')
    assert.equal((await submit('alex@example.org','invalid')).statusCode,400)
    assert.equal((await submit('bad',bytes)).statusCode,400)
    assert.equal((await submit('alex@example.org',Buffer.alloc(2100000))).statusCode,400)
    const first=await submit(' Alex@Example.org ',bytes)
    assert.equal(first.statusCode,200)
    assert.equal(saved.email,'alex@example.org')
    const duplicate=await submit('alex@example.org','%PDF-1.4\nsecond\n%%EOF')
    assert.equal(duplicate.statusCode,200)
    assert.equal(first.body,duplicate.body)
    const suffix='/'+saved.id+'/resume'
    assert.equal((await invoke()).statusCode,401)
    assert.equal((await invoke(suffix)).statusCode,401)
    const headers={cookie:'__Host-ave-admin='+signAdminToken({_id:'admin'})}
    t.mock.method(require('./models/admin'),'findOne',()=>({select:async()=>({_id:'admin'})}))
    t.mock.method(Application,'find',()=>({
        select(fields){assert.equal(fields,'name email createdAt');return this},
        sort(){return this},skip(){return this},limit(){return this},lean:async()=>[{email:saved.email}]
    }))
    assert.equal(JSON.parse((await invoke('',headers)).body).applications[0].email,saved.email)
    t.mock.method(Application,'findById',()=>({select:async()=>saved}))
    const download=await invoke(suffix,headers)
    assert.equal(download.statusCode,200)
    assert.equal(download.isBase64Encoded,true)
    assert.deepEqual(Buffer.from(download.body,'base64'),bytes)
})
