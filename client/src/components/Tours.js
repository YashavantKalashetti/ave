import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { adminAuthHeaders } from '../utils/adminAuth';
import './Tours.css';

export function embedLink(value) {
    const match = value?.trim().match(/^https:\/\/(?:www\.)?kuula\.co\/(?:post|share)\/((?:[a-zA-Z0-9]+\/)?collection\/[a-zA-Z0-9]+|[a-zA-Z0-9]+)\/?(?:[?#].*)?$/);
    return match && match[1] !== 'collection' ? 'https://kuula.co/share/' + match[1] : '';
}

export const sampleTour = process.env.NODE_ENV === 'development' ? 'https://kuula.co/share/5tD5j/collection/7ZpzL' : '';

export function TourViewer({url,title}) {
    const src = embedLink(url);
    if (!src) return null;
    return <section className="tour-view" aria-label="360° virtual tour">
        <div className="tour-heading"><h3>{title}</h3>
        </div>
        <iframe title={title} key={src} loading="lazy" src={src}
            allow="fullscreen; gyroscope; accelerometer; xr-spatial-tracking" allowFullScreen/>
        <small>Drag to look around. Use the full-screen control for a larger view.</small>
    </section>;
}

export function TourField({value,onChange,required=false}) {
    const valid = embedLink(value);
    return <div className="tour-field">
        <label>360° tour · Kuula URL
            <input className="form-control" name="tourURL" type="url" value={value || ''} required={required}
                maxLength={2048} placeholder="https://kuula.co/post/…" onChange={e=>onChange(e.target.value.trim())}/>
        </label>
        <small>{value && !valid ? 'Use an HTTPS kuula.co/post or kuula.co/share link.' : 'Use a public tour. Extra link parameters will be removed.'}</small>
        {valid && <details><summary>Preview tour</summary><TourViewer url={valid} title="360° preview"/></details>}
    </div>;
}

async function request(path='',method='GET',body) {
    const response = await fetch('/api/tours'+path,{
        method, headers:method==='GET' ? {} : {...adminAuthHeaders(),'Content-Type':'application/json'},
        body:body && JSON.stringify(body)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to update tours.');
    return data;
}

export function ProjectTourEditor({project}) {
    const [saved,setSaved] = useState(project.tourURL || '');
    const [url,setUrl] = useState(saved);
    const [busy,setBusy] = useState(false);
    const [message,setMessage] = useState('');
    async function update(next) {
        if (!next && !window.confirm('Remove the 360° tour from this project?')) return;
        setBusy(true);
        try {
            const data = await request('/project/'+project._id,'PATCH',{url:next});
            setSaved(data.tourURL);
            setUrl(data.tourURL);
            setMessage(next ? 'Tour saved.' : 'Tour removed.');
        } catch(e) { setMessage(e.message); }
        finally { setBusy(false); }
    }
    return <fieldset className="tour-edit" disabled={busy}>
        <legend>Project walkthrough</legend>
        <TourField value={url} onChange={v=>{setUrl(v);setMessage('');}}/>
        <button type="button" className="btn btn-dark" disabled={!embedLink(url) || url===saved} onClick={()=>update(url)}>Save tour</button>
        {saved && <button type="button" className="btn btn-outline-danger" onClick={()=>update('')}>Remove tour</button>}
        <p role="status">{message}</p>
    </fieldset>;
}

const empty = {title:'',url:''};
export default function Tours({admin=false}) {
    const [params] = useSearchParams();
    const [query,setQuery] = useState('');
    const [tours,setTours] = useState([]);
    const [projectTours,setProjectTours] = useState([]);
    const [projectError,setProjectError] = useState('');
    const [draft,setDraft] = useState(empty);
    const [busy,setBusy] = useState(true);
    const [error,setError] = useState('');
    useEffect(()=>{
        let active = true;
        const standalone = request().then(data=>{if(active) setTours(data.tours);})
            .catch(()=>{if(active) setError('Standalone tours could not be loaded. Please refresh.');});
        const linked = !admin && fetch('/api/data/').then(response=>{
            if (!response.ok) throw new Error();
            return response.json();
        }).then(({projects})=>{
            if(active) setProjectTours(projects.filter(p=>embedLink(p.tourURL)).map(p=>({
                _id:p._id, title:p.name, kind:'Project', url:p.tourURL, cover:p.mainPicture, location:p.location
            })));
        }).catch(()=>{if(active) setProjectError('Project tours could not be loaded. Please refresh.');});
        Promise.all([standalone,linked]).then(()=>{if(active) setBusy(false);});
        return ()=>{active=false;};
    },[admin]);
    const listings = [...projectTours,...tours];
    const term = query.trim().toLowerCase();
    const matches = listings.filter(t=>[t.title,t.location].join(' ').toLowerCase().includes(term));
    const sample = !admin && sampleTour && params.get('sample')==='1';
    const selected = sample ? {title:'Local sample · Fitness Choice Gym',url:sampleTour}
        : listings.find(t=>t._id===params.get('tour'));
    async function update(remove) {
        if (remove && !window.confirm('Delete this listing? The original tour stays on Kuula.')) return;
        setBusy(true);
        setError('');
        try {
            const id = draft._id;
            const result = await request(id ? '/'+id : '',remove?'DELETE':id?'PATCH':'POST',remove?undefined:{kind:'Demo',...draft});
            setTours(old=>remove ? old.filter(t=>t._id!==id) : id ? old.map(t=>t._id===id ? result.tour : t) : [result.tour,...old]);
            setDraft(empty);
        } catch(e) {setError(e.message);}
        finally {setBusy(false);}
    }
    return <main className="tour-page">
        <Link to={admin?'/admin/projects':'/projects?design=preview'}>← {admin?'Manage projects':'Our projects'}</Link>
        <h1>{admin?'Manage standalone tours':'360° walkthroughs'}</h1>
        {admin && <form onSubmit={e=>{e.preventDefault();update(false);}}>
            <fieldset className="tour-edit" disabled={busy}>
                <legend>{draft._id?'Edit walkthrough':'Add a walkthrough without a project'}</legend>
                <label>Title<input className="form-control" required maxLength={100} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
                <TourField required value={draft.url} onChange={url=>setDraft({...draft,url})}/>
                <button className="btn btn-dark" disabled={!draft.title.trim() || !embedLink(draft.url)}>{draft._id?'Save changes':'Publish tour'}</button>
                {draft._id && <>
                    <button className="btn btn-secondary" type="button" onClick={()=>setDraft(empty)}>Cancel</button>
                    <button className="btn btn-outline-danger" type="button" onClick={()=>update(true)}>Delete tour</button>
                </>}
            </fieldset>
        </form>}
        {error && <p role="alert">{error}</p>}
        {projectError && <p role="alert">{projectError}</p>}
        {busy && <p role="status">Loading…</p>}
        {admin ? <div className="tour-options">{tours.map(t=><button key={t._id} disabled={busy}
            aria-pressed={draft._id===t._id} onClick={()=>setDraft(t)}>{t.title} · Edit</button>)}</div>
        : selected ? <>
            <Link to="/tours">← All walkthroughs</Link>
            <TourViewer title={selected.title} url={selected.url}/>
            {selected.kind==='Project' && <Link to={'/projects/'+selected._id}>View project ↗</Link>}
        </> : <>
            <div className="walk-search" role="search">
                <input type="search" className="form-control" aria-label="Search walkthroughs"
                    placeholder="Search by title, project or location" value={query} onChange={e=>setQuery(e.target.value)}/>
                {query && <button type="button" onClick={()=>setQuery('')}>Clear</button>}
            </div>
            {!busy && listings.length>0 && !matches.length && <p role="status">No matching walkthroughs. Try another title or location.</p>}
            <div className="walk-grid">
            {matches.map(t=><Link key={t._id} className="walk-card" to={'?tour='+t._id}>
                {t.cover && <img src={t.cover.replace('http://res.cloudinary.com/', 'https://res.cloudinary.com/')} alt="" loading="lazy" onError={e=>{e.currentTarget.hidden=true;}}/>}
                <span className="walk-mark" aria-hidden="true">360°</span>
                <span className="walk-caption"><strong>{t.title}</strong>
                    <span>Explore walkthrough →</span>
                </span>
            </Link>)}
            </div>
        </>}
        {!busy && !error && !projectError && !selected && !listings.length && <p>No {admin?'standalone tours':'walkthroughs'} have been published yet.</p>}
        {admin && <Link to="/tours">View public walkthroughs ↗</Link>}
    </main>;
}
