import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import './PortfolioPreview.css';
import { TourViewer, sampleTour } from './Tours';
import { filename, galleryNotes, responsiveImage } from './projectPages/galleryData';

export function usePreview() {
    const { search } = useLocation();
    return process.env.NODE_ENV === 'production' || (process.env.NODE_ENV === 'development' && new URLSearchParams(search).get('design') !== 'original');
}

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
function Comparison({ before, after, a, b }) {
    const [split, setSplit] = useState(50);
    const [failed, setFailed] = useState(false);
    if (!before || !after || failed || before === after) return null;
    const title = a === 'Day' ? 'Day and night' : a === 'Before' ? 'Before and after' : 'Compare project views';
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
        <Comparison before={photos[0]} after={photos[4]} a="Before" b="After"/>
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

export function CaseStudy({project,id}) {
    const sample = new URLSearchParams(useLocation().search).get('sample')==='1' && sampleTour;
    const tour = tours[id];
    const [,,,a,b] = tour || [];
    const pair = galleryNotes[id]?.pair.map(key=>project.images.find(url=>filename(url)===key));
    const curated = pair?.every(Boolean);
    const services = servicesFor({...project,_id:id}).join(' · ');
    return <section className="pf-story">
        <span className="pf-label">Case study · {tour?.[0] || 'Project'}</span>
        <h2>{project.projectName}</h2>
        <dl>{[['Location',project.location],['Plot dimensions',project.dimensions],['Duration',project.duration+' months'],['Services',services]].filter(([,value])=>value).map(([key,value])=>
            <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
        <div className="pf-description" dangerouslySetInnerHTML={{__html:project.description}}/>
        {curated && <Comparison before={secure(pair[0])} after={secure(pair[1])} a={a} b={b}/>}
        <TourViewer url={project.tourURL || sample || ''} title={project.tourURL ? '360° walkthrough' : 'Local sample · Fitness Choice Gym (separate demo)'}/>
        <StagePhotos project={project}/>
    </section>;
}
