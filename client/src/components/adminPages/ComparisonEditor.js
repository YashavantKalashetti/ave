import {useEffect,useState} from 'react'
import {toast} from 'react-toastify'
import {adminAuthHeaders} from '../../utils/adminAuth'
import {Comparison,initialComparison} from '../PortfolioPreview'
import {imageUrl} from '../projectPages/galleryData'
import './ComparisonEditor.css'

const defaults={title:'Day and night',leftLabel:'Day',rightLabel:'Night',left:null,right:null}
export function complete(c,photos) {
    return c && c.title.trim() && c.leftLabel.trim() && c.rightLabel.trim() &&
        c.left!==c.right && photos.includes(c.left) && photos.includes(c.right)
}

function usePreview(photo) {
    const [url,setUrl]=useState('')
    useEffect(()=>{
        if (!(photo instanceof File)) return
        const src=URL.createObjectURL(photo)
        setUrl(src)
        return ()=>URL.revokeObjectURL(src)
    },[photo])
    return typeof photo==='string' ? imageUrl(photo) : photo ? url : ''
}

function Thumbnail({photo,index,selected,onClick}) {
    const src=usePreview(photo)
    return <button type="button" aria-pressed={selected} onClick={onClick}>
        <img src={typeof photo==='string'?imageUrl(photo,360):src} loading="lazy" alt=""/>
        {index===0?'Main photo':'Photo '+index}
    </button>
}

export function ComparisonEditor({photos,value,onChange,disabled}) {
    const [side,setSide]=useState('left')
    const c=value || defaults
    const left=usePreview(c.left)
    const right=usePreview(c.right)
    const update=changes=>onChange({...c,...changes})
    return <fieldset className="ave-picker" disabled={disabled}>
        <legend>Photo comparison</legend>
        <label><input type="checkbox" checked={!!value} onChange={e=>onChange(e.target.checked?defaults:null)}/> Show a comparison on this project</label>
        {value && <>
            <div className="ave-labels">
                {['title','leftLabel','rightLabel'].map((key,i)=><label key={key}>
                    {['Comparison title','Left label','Right label'][i]}
                    <input type="text" maxLength={i?24:80} value={c[key]} onChange={e=>update({[key]:e.target.value})}/>
                </label>)}
            </div>
            <p>Choose a side, then select its photo below.</p>
            <div className="ave-sides">
                {['left','right'].map(key=><button key={key} type="button" aria-pressed={side===key} onClick={()=>setSide(key)}>
                    {key==='left'?'Left':'Right'} · {photos.includes(c[key]) ? (photos.indexOf(c[key])===0?'Main photo':'Photo '+photos.indexOf(c[key])):'Choose photo'}
                </button>)}
                <button type="button" onClick={()=>update({left:c.right,right:c.left})}>Swap photos</button>
            </div>
            <div className="ave-thumbs">
                {photos.map((photo,index)=><Thumbnail key={index} photo={photo} index={index} selected={photo===c[side]}
                    onClick={()=>{update({[side]:photo}); setSide(side==='left'?'right':'left')}}/>)}
            </div>
            {complete(c,photos) ? <Comparison key={left+right} before={left} after={right} heading={c.title} a={c.leftLabel} b={c.rightLabel}/> :
                <small>Choose two different photos and fill in all three names to preview.</small>}
        </>}
    </fieldset>
}

export function SavedComparison({project,onSaved}) {
    const [value,setValue]=useState(()=>initialComparison(project))
    const [busy,setBusy]=useState(false)
    const photos=[project.mainPicture,...project.images].filter(Boolean)
    async function save() {
        if (!value && !window.confirm('Hide the comparison? This keeps both photos.')) return
        setBusy(true)
        try {
            const response=await fetch('/api/data/comparison/'+project._id,{
                method:'PATCH', headers:{...adminAuthHeaders(),'Content-Type':'application/json'},
                body:JSON.stringify({comparison:value})
            })
            const data=await response.json()
            if (!response.ok) return toast.error(data.error || 'Could not save comparison')
            onSaved(data.comparison)
            toast.success(value?'Comparison saved':'Comparison hidden')
        } catch {toast.error('Could not save comparison. Please try again.')}
        finally {setBusy(false)}
    }
    return <section className="ave-comparison-section">
        <ComparisonEditor photos={photos} value={value} onChange={setValue} disabled={busy}/>
        <button className="btn btn-dark" type="button" disabled={busy || !!value && !complete(value,photos)} onClick={save}>
            {busy?'Saving…':value?'Save comparison':'Hide comparison'}
        </button>
    </section>
}
