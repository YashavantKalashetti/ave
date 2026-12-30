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
            <small>AVE stores your details for recruitment. Only admins can see your application here. Your sharing settings control who can open the link. One application per email address.</small>
            {error && <p role="alert">{error}</p>}
            <button disabled={busy}>{busy ? 'Submitting…' : 'Submit application'}</button>
        </form>}
    </main>
}

export function CareerApplications() {
    const [page,setPage] = useState(1)
    const [data,setData] = useState(null)
    const [failed,setFailed] = useState(false)
    useEffect(()=>{
        const controller = new AbortController()
        setData(null)
        setFailed(false)
        fetch('/api/careers?page=' + page, {signal:controller.signal, cache:'no-store'})
            .then(response=>{
                if (!response.ok) throw Error()
                return response.json()
            })
            .then(result=>{ if (!controller.signal.aborted) setData(result) })
            .catch(()=>{ if (!controller.signal.aborted) setFailed(true) })
        return ()=>controller.abort()
    },[page])

    return <main className="ave-career career-list">
        <p className="career-label">Recruitment</p>
        <h1>Career applications</h1>
        {failed && <p role="alert">Could not load applications. Check your admin session and refresh.</p>}
        {!data && !failed && <p role="status">Loading applications…</p>}
        {data && !data.applications.length && <p>No applications yet.</p>}
        {data?.applications.map(item=><article key={item._id}>
            <div><strong>{item.name}</strong><br/>{item.email}</div>
            <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString('en-IN',{dateStyle:'medium'})}</time>
            {item.resumeUrl ? <a href={item.resumeUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">View résumé ↗</a>
                : <a href={'/api/careers/'+item._id+'/resume'} download>Download résumé</a>}
        </article>)}
        {(page > 1 || data?.more) && <div className="career-pages">
            <button disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button>
            Page {page}
            <button disabled={!data?.more} onClick={()=>setPage(page+1)}>Next</button>
        </div>}
    </main>
}
