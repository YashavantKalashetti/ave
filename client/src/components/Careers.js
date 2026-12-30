import {adminAuthHeaders} from '../utils/adminAuth'
import { useEffect, useState } from 'react'
import './Careers.css'

export default function Careers() {
    const [busy,setBusy] = useState(false)
    const [error,setError] = useState('')
    const [sent,setSent] = useState(false)

    async function submit(event) {
        event.preventDefault()
        const data = Object.fromEntries(new FormData(event.currentTarget))
        setBusy(true)
        setError('')
        try {
            const response = await fetch('/api/careers', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)})
            const result = await response.json()
            if (response.ok && result.ok) setSent(true)
            else setError(result.error || 'Unable to submit. Please try again.')
        } catch {
            setError('Unable to confirm submission. Please try again.')
        } finally { setBusy(false) }
    }

    return <main className="ave-career">
        <p className="career-label">Careers at AVE</p>
        <h1>Join our team</h1>
        {sent ? <p role="status">Thank you for your interest in AVE. We keep one application per email address. If you applied before, your original résumé stays on file.</p> :
        <form onSubmit={submit}>
            <p>Share your résumé for construction and interior design opportunities. Our team will contact you if a role matches your profile.</p>
            <label>Full name<input name="name" autoComplete="name" required maxLength={100} pattern=".*\S.*"/></label>
            <label>Email address<input type="email" name="email" autoComplete="email" required maxLength={254}/></label>
            <label>Résumé link<input type="url" name="resumeUrl" maxLength={2048} placeholder="https://drive.google.com/…" aria-describedby="resume-help" required/></label>
            <small id="resume-help">Paste a view-only file link from Google Drive, Google Docs, OneDrive or Dropbox. Check that it opens without requesting access.</small>
            {error && <p role="alert">{error}</p>}
            <button disabled={busy}>{busy ? 'Submitting…' : 'Submit application'}</button>
        </form>}
    </main>
}

export function CareerApplications() {
    const [page,setPage] = useState(1)
    const [data,setData] = useState(null)
    const [draft,setDraft] = useState('')
    const [query,setQuery] = useState('')
    const [selected,setSelected] = useState([])
    const [busy,setBusy] = useState(false)
    const [notice,setNotice] = useState('')
    const [revision,refresh] = useState(0)
    const [failed,setFailed] = useState(false)
    useEffect(()=>{
        const controller = new AbortController()
        setSelected([])
        setData(null)
        setFailed(false)
        fetch('/api/careers?page=' + page + '&q=' + encodeURIComponent(query), {signal:controller.signal, cache:'no-store'})
            .then(response=>{
                if (!response.ok) throw Error()
                return response.json()
            })
            .then(result=>{ if (controller.signal.aborted) return
                if (page > 1 && !result.applications.length) setPage(page-1)
                else setData(result) })
            .catch(()=>{ if (!controller.signal.aborted) setFailed(true) })
        return ()=>controller.abort()
    },[page,query,revision])

    function search(value) {
        setNotice('')
        setDraft(value)
        setQuery(value.trim())
        setPage(1)
        refresh(n=>n+1)
    }

    async function remove(ids) {
        const target = ids.length === 1
            ? 'the application from ' + data.applications.find(row=>row._id===ids[0]).email
            : ids.length + ' selected applications'
        if (!window.confirm('Permanently delete ' + target + '? Stored PDFs will also be deleted. External files are unaffected. This cannot be undone.')) return
        setBusy(true)
        try {
            const response = await fetch('/api/careers',{
                method:'DELETE', headers:{...adminAuthHeaders(),'Content-Type':'application/json'},
                body:JSON.stringify({ids})
            })
            if (!response.ok) throw Error()
            const {deleted} = await response.json()
            setNotice(deleted + (deleted===1 ? ' application deleted.' : ' applications deleted.'))
        } catch {
            setNotice('Could not confirm deletion. Check the refreshed list before trying again.')
        } finally {
            setBusy(false)
            refresh(n=>n+1)
        }
    }

    return <main className="ave-career career-list">
        <p className="career-label">Recruitment</p>
        <h1>Career applications</h1>
        <form className="career-search" onSubmit={e=>{e.preventDefault(); search(draft)}}>
            <input type="search" aria-label="Search by name or email" placeholder="Search by name or email"
                maxLength={100} value={draft} disabled={busy} onChange={e=>setDraft(e.target.value)}/>
            <button disabled={busy}>Search</button>
            {query && <button type="button" disabled={busy} onClick={()=>search('')}>Clear</button>}
        </form>
        {notice && <p role="status">{notice}</p>}
        {!!data?.applications.length && <div className="career-tools">
            <label><input type="checkbox" disabled={busy} checked={selected.length===data.applications.length}
                onChange={e=>setSelected(e.target.checked ? data.applications.map(row=>row._id) : [])}/>Select this page</label>
            <button className="career-delete" disabled={busy || !selected.length} onClick={()=>remove(selected)}>Delete selected ({selected.length})</button>
        </div>}
        {failed && <p role="alert">Could not load applications. Check your admin session and refresh.</p>}
        {!data && !failed && <p role="status">Loading applications…</p>}
        {data && !data.applications.length && <p>{query ? 'No matching applications.' : 'No applications yet.'}</p>}
        {data?.applications.map(item=><article key={item._id}>
            <input type="checkbox" aria-label={'Select '+item.email} disabled={busy} checked={selected.includes(item._id)}
                onChange={e=>setSelected(e.target.checked ? [...selected,item._id] : selected.filter(id=>id!==item._id))}/>
            <div><strong>{item.name}</strong><br/>{item.email}</div>
            <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString('en-IN',{dateStyle:'medium'})}</time>
            {item.resumeUrl ? <a href={item.resumeUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">View résumé ↗</a>
                : <a href={'/api/careers/'+item._id+'/resume'} download>Download résumé</a>}
            <button className="career-delete" disabled={busy} onClick={()=>remove([item._id])}>Delete</button>
        </article>)}
        {(page > 1 || data?.more) && <div className="career-pages">
            <button disabled={busy || page===1} onClick={()=>setPage(page-1)}>Previous</button>
            Page {page}
            <button disabled={busy || !data?.more} onClick={()=>setPage(page+1)}>Next</button>
        </div>}
    </main>
}
