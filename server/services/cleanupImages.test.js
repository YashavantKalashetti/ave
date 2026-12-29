const test = require('node:test')
const assert = require('node:assert/strict')
const cloud = require('cloudinary').v2
const Project = require('../models/project')
const Review = require('../models/testimonial')
const Partner = require('../models/partner')
const cleanup = require('./cleanupImages')
const url = name => 'https://res.cloudinary.com/example/image/upload/v123/'+name+'.jpg'

test('remove only unused original images from our cloud',async t=>{
    t.mock.method(cloud,'config',()=>({cloud_name:'example'}))
    const calls=[]
    t.mock.method(cloud.uploader,'destroy',async(id,options)=>{
        calls.push([id,options])
        if(id==='fail') throw Error('offline')
        return {result:'ok'}
    })
    const rows = items=>()=>({lean:async()=>items})
    t.mock.method(Project,'find',rows([{images:[url('gallery')],stagePhotos:[url('stage')],mainPicture:url('cover')}]))
    t.mock.method(Review,'find',rows([{imageUrl:url('avatar').replace('https:', 'http:')}]))
    t.mock.method(Partner,'find',rows([{logo:url('logo')}]))
    const result=await cleanup([...['gallery','stage','cover','avatar','logo','folder/old','folder/old'].map(url),
        url('external').replace('example','other'),url('movie').replace('/image/', '/video/'),'',undefined])
    assert.deepEqual(result,{})
    assert.deepEqual(calls,[['folder/old',{resource_type:'image',invalidate:true}]])
    t.mock.method(console,'warn',()=>{})
    assert.ok((await cleanup([url('fail')])).cleanupWarning)
    Project.find.mock.mockImplementation(()=>{throw Error('offline')})
    assert.ok((await cleanup([url('unknown')])).cleanupWarning)
    assert.equal(calls.length,2)
})

test('review deletion and explicit photo removal clean up only after a successful write',async t=>{
    const router = require('../routes/testimonials')
    const run = method => router.stack.find(x=>x.route?.methods[method]).route.stack.at(-1).handle
    const req={params:{id:'a'.repeat(24)}, body:{name:'Home',quote:'Good',removeImage:'true'}}
    const res={status(code){this.code=code;return this},json(data){return data}}
    const photo={imageUrl:url('avatar'),mediaType:'youtube',youtubeURL:'https://youtu.be/example'}
    t.mock.method(cloud,'config',()=>({cloud_name:'example'}))
    const removed=[]
    t.mock.method(cloud.uploader,'destroy',async id=>{removed.push(id);return {result:'ok'}})
    for(const model of [Project,Review,Partner]) t.mock.method(model,'find',()=>({lean:async()=>[]}))
    t.mock.method(Review,'findById',async()=>photo)
    t.mock.method(Review,'findOneAndUpdate',async()=>null)
    await run('patch')(req,res)
    assert.equal(res.code,409)
    assert.equal(removed.length,0)
    Review.findOneAndUpdate.mock.mockImplementation(async(_,updates)=>({...photo,...updates}))
    const result=await run('patch')(req,res)
    assert.equal(result.testimonial.imageUrl,'')
    assert.deepEqual(removed,['avatar'])
    t.mock.method(Review,'findByIdAndDelete',async()=>({imageUrl:url('other')}))
    await run('delete')(req,res)
    assert.deepEqual(removed,['avatar','other'])
})
