import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import './PortfolioPreview.css';
import { TourViewer, sampleTour } from './Tours';
import { filename, galleryNotes, responsiveImage } from './projectPages/galleryData';


// Editorial preview based on the current galleries. Never infer renovation from a finished photo.
const tours = {
    '6a91aa526aa86b9e8beaa092': ['Residence', 0, 2, 'Day', 'Night'],
    '6a901e4432f53faaabe9729f': ['Duplex', 2, 3, 'Day', 'Night'],
    '6a901b9032f53faaabe9728a': ['Office', 0, 1, 'Exterior', 'Interior'],
    '6a6f094675a1a764f9b277bc': ['Twin residences', 22, 21, 'Day', 'Night'],
    '6a6dfe9be96fef22cf7e6a62': ['Triplex', 6, 0, 'Staircase', 'Under the stairs'],
};

export function servicesFor(p) {
    if (p.photoServices?.length) return [...new Set(p.photoServices.map(item => item.service))];
    const text = (p.description || '').replace(/<[^>]+>/g, ' ');
    const tags = tours[p._id] ? ['Construction', 'Interiors'] : [];
    if (!tours[p._id]) {
        if (/construction|residence|building/i.test(text)) tags.push('Construction');
        if (/interior/i.test(text)) tags.push('Interiors');
    }
    return tags;
}

export const stages = ['Site preparation', 'Foundation', 'Structure', 'Finishes', 'Handover'];
const secure = src => src?.replace('http://res.cloudinary.com/', 'https://res.cloudinary.com/');
export function initialComparison(project) {
    if (project.comparison !== undefined) return project.comparison
    const id = project._id
    const pair = galleryNotes[id]?.pair.map(key=>project.images.find(url=>filename(url)===key))
    if (pair?.every(Boolean)) {
        const [,,,leftLabel,rightLabel] = tours[id]
        return {title:leftLabel==='Day'?'Day and night':'Compare project views',leftLabel,rightLabel,left:pair[0],right:pair[1]}
    }
    const photos=project.stagePhotos || []
    if (photos[0] && photos[4] && [photos[0],photos[4]].every(url=>project.images.includes(url))) {
        return {title:'Before and after',leftLabel:'Before',rightLabel:'After',left:photos[0],right:photos[4]}
    }
    return null
}

export function Comparison({ before, after, a, b, heading }) {
    const [split, setSplit] = useState(50);
    const [failed, setFailed] = useState(false);
    if (!before || !after || failed || before === after) return null;
    const title = heading || (a === 'Day' ? 'Day and night' : a === 'Before' ? 'Before and after' : 'Compare project views');
    return <>
            <h3>{title}</h3>
            <div className="pf-compare">
                <img {...responsiveImage(after,'(max-width:1200px) 90vw, 1100px',()=>setFailed(true))} alt={b}/>
                <img {...responsiveImage(before,'(max-width:1200px) 90vw, 1100px',()=>setFailed(true))} alt={a} style={{clipPath:'inset(0 '+(100-split)+'% 0 0)'}}/>
                <span>{a}</span><span>{b}</span>
                <div style={{left:split+'%'}} aria-hidden="true"><b>↔</b></div>
                <input type="range" aria-label={title} min="0" max="100" value={split}
                    onChange={e=>setSplit(+e.target.value)}/>
            </div>
    </>;
}

function StagePhotos({ project }) {
    const photos = stages.map((_, i) => {
        const url = project.stagePhotos?.[i];
        return url && project.images.includes(url) ? secure(url) : null;
    });
    return <>
        {project.comparison === undefined && <Comparison before={photos[0]} after={photos[4]} a="Before" b="After"/>}
        {photos.some(Boolean) && <>
            <h3>Construction timeline</h3>
            <ol className="pf-stages">
                {stages.map((stage,i) => photos[i] && <li key={stage}>
                    <strong>{stage}</strong>
                    <img src={photos[i]} alt={stage} loading="lazy"/>
                </li>)}
            </ol>
        </>}
    </>;
}

export function ProjectHeader({project,id}) {
    const tour = tours[id];
    const services = servicesFor({...project,_id:id}).join(' · ');
    return <header className="pf-story pf-project-header">
        <span className="pf-label">Case study · {tour?.[0] || 'Project'}</span>
        <h1>{project.projectName}</h1>
        <dl>{[['Location',project.location],['Plot dimensions',project.dimensions],['Duration',project.duration+' months'],['Services',services]].filter(([,value])=>value).map(([key,value])=>
            <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
    </header>;
}

export function CaseStudy({project,id}) {
    const sample = new URLSearchParams(useLocation().search).get('sample')==='1' && sampleTour;
    const tour = tours[id];
    const [,,,a,b] = tour || [];
    const pair = galleryNotes[id]?.pair.map(key=>project.images.find(url=>filename(url)===key));
    const custom = project.comparison;
    const available = [project.mainPicture,...project.images];
    const curated = custom === undefined && pair?.every(Boolean);
    return <section className="pf-story pf-media">
        {custom && available.includes(custom.left) && available.includes(custom.right) &&
            <Comparison before={secure(custom.left)} after={secure(custom.right)} a={custom.leftLabel} b={custom.rightLabel} heading={custom.title}/>}
        {curated && <Comparison before={secure(pair[0])} after={secure(pair[1])} a={a} b={b}/>}
        <TourViewer url={project.tourURL || sample || ''} title={project.tourURL ? '360° walkthrough' : 'Local sample · Fitness Choice Gym (separate demo)'}/>
        <StagePhotos project={project}/>
    </section>;
}
