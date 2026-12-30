import {useState,useEffect} from 'react'
import {adminAuthHeaders} from '../../utils/adminAuth'

export default function AboutEditor({section,onSave}) {
    const [editing,setEditing]=useState(false)
    const [busy,setBusy]=useState(false)
    const [message,setMessage]=useState('')
    const [photo,setPhoto]=useState(null)
    const [preview,setPreview]=useState('')
    const heading=section._id==='heading'
    useEffect(()=>{
        if (!photo) {setPreview('');return}
        const url=URL.createObjectURL(photo)
        setPreview(url)
        return ()=>URL.revokeObjectURL(url)
    },[photo])

    async function save(event) {
        event.preventDefault()
        const body=new FormData(event.currentTarget)
        body.set('revision',section.revision || 0)
        if (photo) body.set('photo',photo)
        setBusy(true)
        setMessage('')
        try {
            const response=await fetch('/api/about/'+section._id,{
                method:'PATCH',headers:adminAuthHeaders(),body
            })
            const data=await response.json()
            if (!response.ok) return setMessage(data.error || 'Could not save. Refresh and try again.')
            onSave(data.section)
            setEditing(false)
            setPhoto(null)
            setMessage(data.cleanupWarning || 'Saved.')
        } catch {setMessage('Unable to confirm changes. Refresh and check before retrying.')}
        finally {setBusy(false)}
    }

    return <div style={{maxWidth:720,width:'100%',margin:'12px auto',textAlign:'left'}}>
        {!editing ? <button type="button" className="btn btn-outline-dark" onClick={()=>{setMessage('');setEditing(true)}}>
            {heading?'Edit heading':'Edit profile and photo'}
        </button> :
        <form onSubmit={save} style={{padding:16,border:'1px solid #c8a96e',borderRadius:10,background:'white'}}>
            <fieldset disabled={busy} style={{display:'grid',gap:12,minWidth:0}}>
                {heading ? <label>Page heading<input className="form-control" required name="heading" maxLength={100} defaultValue={section.heading}/></label> :
                <>
                    <img src={preview || section.profileImageURL} alt="Profile preview" style={{width:120,height:120,objectFit:'cover',borderRadius:8}}/>
                    <label>Replace photo (JPEG, PNG or WebP, up to 4 MB)
                        <input className="form-control" style={{height:'auto'}} type="file" accept="image/jpeg,image/png,image/webp"
                            onChange={e=>{
                                const file=e.target.files[0]
                                if (file?.size>4*1024*1024) {
                                    e.target.value=''
                                    setPhoto(null)
                                    setMessage('Choose a photo up to 4 MB.')
                                } else {setPhoto(file);setMessage('')}
                            }}/>
                    </label>
                    {[['fullName','Full name',100],['role','Role',120],['email','Email',254,'email'],['instagramURL','Instagram profile URL',256,'url']].map(([name,label,max,type])=>
                        <label key={name}>{label}<input className="form-control" type={type || 'text'} required={!type}
                            name={name} maxLength={max} defaultValue={section[name]}/></label>)}
                    <label>Biography<textarea name="roleDescription" className="form-control" rows={9} maxLength={6000} required defaultValue={section.roleDescription}/></label>
                </>}
                <div className="d-flex gap-2 flex-wrap">
                    <button className="btn btn-dark">{busy?'Saving…':'Save changes'}</button>
                    <button type="button" className="btn btn-light" onClick={()=>{setEditing(false);setPhoto(null);setMessage('')}}>Cancel</button>
                </div>
            </fieldset>
        </form>}
        {message && <p role="status">{message}</p>}
    </div>
}
