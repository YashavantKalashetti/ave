import ProjectTile from './ProjectTile';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { filename, galleryNotes, imageUrl, responsiveImage } from './galleryData';
import { servicesFor } from '../PortfolioPreview';
import './ProjectExplorer.css';

const path = id => '/projects/' + id;
const statusName = status => status === 'completed' ? 'Completed' : 'In progress';

function Cards({ projects, list = false }) {
    return <div className={'studio-cards' + (list ? ' studio-list' : '')}>
        {projects.map((p,i) => <Link key={p._id} to={path(p._id)}>
            <div className="studio-cover">
                <img {...responsiveImage(p.mainPicture, list ? '180px' : '(max-width: 700px) 92vw, 46vw')}
                    alt={p.name} loading={i < 2 ? 'eager' : 'lazy'} decoding="async"/>
            </div>
            <div className="studio-caption">
                <small>{statusName(p.status)} · {p.duration} months</small>
                <h2>{p.name}</h2>
                <p>{p.location} · {p.dimensions} ft</p>
            </div>
            <span aria-hidden="true">↗</span>
        </Link>)}
    </div>;
}

export function ProjectExplorer({projects,loading,error}) {
    const [query,setQuery] = useState('');
    const [service,setService] = useState('');
    const [status,setStatus] = useState('');
    const [list,setList] = useState(false);
    const results = projects.filter(p =>
        (!service || servicesFor(p).includes(service)) && (!status || p.status === status) &&
        [p.name,p.location,p.dimensions].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
    return <main className="studio studio-explorer">
        <header className="tour-heading">
            <div><span className="pf-label">AVE Construction and Interiors</span><h1>Our projects</h1></div>
            <Link className="tour-entry" to="/tours">360° walkthroughs ↗
                <svg aria-hidden="true" width="100%" height="100%">
                    <rect width="100%" height="100%" rx="24" pathLength="100"/>
                </svg></Link>
        </header>
        <div className="studio-tools">
            <input type="search" placeholder="Search by project or location" aria-label="Search projects" value={query} onChange={e=>setQuery(e.target.value)}/>
            <div className="studio-services" role="group" aria-label="Filter by service">
                {['Construction','Interiors'].map(s=><button key={s} aria-pressed={service===s}
                    onClick={()=>setService(service===s ? '' : s)}>{s}</button>)}
            </div>
            <select aria-label="Status" value={status} onChange={e=>setStatus(e.target.value)}>
                <option value="">All stages</option><option value="completed">Completed</option><option value="in_progress">In progress</option>
            </select>
            <div>{['Grid','List'].map((label,i)=><button key={label} aria-pressed={list===Boolean(i)} onClick={()=>setList(Boolean(i))}>{label}</button>)}</div>
        </div>
        <p role="status">{loading ? 'Loading projects…' : error || (results.length + (results.length===1 ? ' project' : ' projects'))}</p>
        {list ? <Cards projects={results} list/> : results.length > 0 && (
            <div className="grid-gallery">
                {results.map(p=><ProjectTile key={p._id} project={p}/>)}
            </div>
        )}
        {!loading && !error && !results.length && <div>No matches. <button onClick={()=>{setStatus('');setService('');setQuery('')}}>Clear filters</button></div>}
    </main>;
}

function Viewer({items,initial,onClose,name}) {
    const dialog = useRef(null);
    const touch = useRef(null);
    const [index,setIndex] = useState(initial);
    const [zoom,setZoom] = useState(false);
    const move = delta => {
        setZoom(false);
        setIndex(i => (i+delta+items.length)%items.length);
    };
    useEffect(()=>{
        const el = dialog.current;
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        el.showModal();
        return ()=>{ el.close(); document.body.style.overflow = old; };
    },[]);
    return <dialog className="studio-viewer" ref={dialog} aria-label="Project photographs" onCancel={onClose}
        onKeyDown={e=>{
            if (e.key==='ArrowLeft') move(-1);
            if (e.key==='ArrowRight') move(1);
        }}>
        <div className="studio-bar">
            <span aria-live="polite">{index+1} / {items.length}</span>
            <button onClick={()=>setZoom(!zoom)}>{zoom ? 'Fit' : 'Zoom'}</button>
            <button onClick={onClose}>Close ×</button>
        </div>
        <div className={zoom ? 'studio-zoom' : 'studio-fit'} key={index}
            onTouchStart={e=>{touch.current=e.touches.length===1 ? e.touches[0] : null;}}
            onTouchEnd={e=>{
                if (zoom || !touch.current) return;
                const dx=e.changedTouches[0].clientX-touch.current.clientX;
                const dy=e.changedTouches[0].clientY-touch.current.clientY;
                if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)) move(dx<0 ? 1 : -1);
                touch.current=null;
            }}>
            <img src={imageUrl(items[index])} alt={name+' photograph '+(index+1)}/>
        </div>
        <div className="studio-bar">
            <button onClick={()=>move(-1)}>← Previous</button><button onClick={()=>move(1)}>Next →</button>
        </div>
    </dialog>;
}

export function ProjectGallery({project,id}) {
    const [room,setRoom] = useState('');
    const [open,setOpen] = useState(null);
    const [related,setRelated] = useState([]);
    const rooms=galleryNotes[id]?.rooms || {};
    const tags = new Map(project.photoServices?.map(item=>[item.url,item.service]));
    const matches = (url,key) => !key || tags.get(url)===key || rooms[key]?.includes(filename(url));
    const items=project.images.filter(url=>matches(url,room));
    useEffect(()=>{
        const controller=new AbortController();
        fetch('/api/data/',{signal:controller.signal}).then(r=>r.json()).then(({projects})=>{
            const score=p=>Number(p.location===project.location)*2+Number(p.dimensions===project.dimensions);
            setRelated(projects.filter(p=>p._id!==id).sort((a,b)=>score(b)-score(a)).slice(0,2));
        }).catch(()=>{});
        return ()=>controller.abort();
    },[id,project.location,project.dimensions]);
    return <div className="studio">
        {project.images.length>0 && <>
            <h2>Project gallery</h2>
            <div className="pf-tabs">
                {['','Construction','Interiors',...Object.keys(rooms)].filter(k=>!k || project.images.some(url=>matches(url,k))).map(k=>
                    <button key={k} aria-pressed={room===k} onClick={()=>setRoom(k)}>{k || 'All photos'}</button>)}
            </div>
            <div className="studio-photos">
                {items.map((url,i)=><button key={url} aria-label={'Open photo '+(i+1)} onClick={()=>setOpen(i)}>
                    <img {...responsiveImage(url,'(max-width:700px) 46vw, 31vw')} loading="lazy" decoding="async" alt={project.projectName+' '+(room || 'project')+' '+(i+1)}/>
                </button>)}
            </div>
            {open!==null && <Viewer items={items} initial={open} name={project.projectName} onClose={()=>setOpen(null)}/>}
        </>}
        {project.description && <section className="pf-description">
            <h2>Project description</h2>
            <div dangerouslySetInnerHTML={{__html:project.description}}/>
        </section>}
        {related.length>0 && <section className="studio-related"><h2>Explore more projects</h2><Cards projects={related}/></section>}
        <Link className="studio-enquire" to="/#enquiry">Discuss your project ↗</Link>
    </div>;
}
