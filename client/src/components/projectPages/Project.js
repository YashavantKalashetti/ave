import { useContext, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loading from "../partials/Loader";
import DOMPurify from 'dompurify';
// import QuiltedImageList from "./PhotoGrid";
import WovenImageList from "./PhotoGrid";
import { AuthContext } from "../../contexts/AuthContext";
import { CaseStudy, usePreview } from '../PortfolioPreview';
import { ProjectGallery } from './ProjectExplorer';

function youtubeEmbed(value) {
    try {
        const url = new URL(value);
        const host = url.hostname.replace(/^(www|m)\./, '');
        if (!['youtube.com','youtube-nocookie.com','youtu.be'].includes(host)) return undefined;
        const [,kind,video] = url.pathname.split('/');
        const id = host === 'youtu.be' ? kind : kind === 'watch' ? url.searchParams.get('v') : video;
        if (!id || !/^[\w-]{11}$/.test(id)) return undefined;
        if (kind === 'embed' && url.protocol === 'https:') return url.href;
        return 'https://www.youtube.com/embed/' + id;
    } catch { return undefined; }
}

function InstagramVideo({ url }) {
    const frame = useRef(null);
    const [height, setHeight] = useState(null);
    const match = url.trim().match(/^https?:\/\/(?:www\.|m\.)?instagram\.com\/(reel|reels|p|tv)\/([\w-]+)(?:[/?#]|$)/i);

    useEffect(() => {
        const resize = event => {
            if (event.origin !== 'https://www.instagram.com' ||
                !frame.current || event.source !== frame.current.contentWindow) return;
            let message;
            try {
                message = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
            } catch { return; }
            const size = Number(message?.details?.height);
            if (message?.type === 'MEASURE' && size >= 200 && size <= 3000) {
                setHeight(Math.ceil(size));
            }
        };
        window.addEventListener('message', resize);
        return () => window.removeEventListener('message', resize);
    }, []);

    if (!match) return null;
    const post = `https://www.instagram.com/${match[1] === 'reels' ? 'reel' : match[1]}/${match[2]}/`;
    return (
        <div style={{ width: '95%', maxWidth: 400, textAlign: 'center' }}>
            {/* Reserve space for the 4:5 preview and Instagram controls before measurement. */}
            <div style={{ position: 'relative', boxSizing: 'content-box', height: height ?? 250, paddingBottom: height ? 0 : '125%' }}>
                <iframe ref={frame} src={post + 'embed/'}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, borderRadius: 12 }}
                    allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen
                    title="Instagram project video" />
            </div>
            <a href={post} target="_blank" rel="noopener noreferrer">Watch on Instagram</a>
        </div>
    );
}

const Project = () => {
    const { user } = useContext(AuthContext)

    const { id } = useParams();
    const preview = usePreview();
    
    const [project, setState] = useState({
        projectName: '',
        location: '',
        dimensions: '',
        duration: '',
        description: '',
        mainPicture: '',
        images: [],
        videoURL: '',
        videoType: 'youtube',
        instagramURL: '',
        facebookURL: '',
        featured: false,
        featuredOrder: 0,
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');


    useEffect(() => {
        const controller = new AbortController();
        const getProject = async ()=>{

            try {
                setLoading(true)
                setError('')
                const response = await fetch(`/api/data/${id}`,{
                    method: 'GET', signal: controller.signal
                  })
              
                  if(response.ok){
                    const { project } = await response.json()
                    setState({
                        projectName: project?.name,
                        location: project?.location,
                        dimensions: project?.dimensions,
                        duration: project?.duration,
                        description: DOMPurify.sanitize(project.description),
                        mainPicture: project?.mainPicture,
                        images: Array.isArray(project?.images) ? project.images.filter(Boolean) : [],
                        stagePhotos: project.stagePhotos || [],
                        photoServices: project.photoServices || [],
                        videoURL: project?.videoURL,
                        tourURL: project?.tourURL,
                        videoType: project?.videoType || 'youtube',
                        instagramURL: project?.instagramURL || '',
                        facebookURL: project?.facebookURL || '',
                        featured: project?.featured || false,
                        featuredOrder: project?.featuredOrder || 0,
                      });
                  }else{
                    const { error } = await response.json()
                    setError(error)
                  }
            } catch (error) {
                if (!controller.signal.aborted) setError(error.message)
            }finally{
                if (!controller.signal.aborted) setLoading(false)
            }
        }
    
        getProject();
        return () => controller.abort();
      },[id]);


      if(loading){
        return(
            <Loading bgColor={"black"} color={"black"} title={"Fetching"}/>
        )
      }

      if(error){
        return(
            <div className="container mt-5">
                <Link
                    to={preview ? "/projects?design=preview" : "/projects"}
                    style={{
                        display: 'inline-flex', alignItems: 'center', gap: 8,
                        color: '#c8a96e', textDecoration: 'none',
                        fontWeight: 700, letterSpacing: '0.06em', fontSize: '0.9rem',
                        marginBottom: 20,
                    }}
                >
                    ← Back to Projects
                </Link>
                <h1>{error}</h1>
            </div>
        )
      }

    return ( 
        <div className="root-layout" style={{ position: 'relative' }}>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 24px 4px',
                flexWrap: 'wrap',
                gap: 12,
            }}>
                <Link
                    to="/projects"
                    style={{
                        display: 'inline-flex', alignItems: 'center', gap: 8,
                        color: '#c8a96e', textDecoration: 'none',
                        fontWeight: 700, letterSpacing: '0.06em', fontSize: '0.92rem',
                    }}
                >
                    ← Back to Projects
                </Link>
                {user?.isAdmin &&
                    <Link
                        className="btn btn-warning"
                        to={`/admin/add-photos/${id}`}
                        style={{ fontWeight: 700, letterSpacing: '0.05em' }}
                    >
                        ⚙ Manage Images
                    </Link>
                }
            </div>

            {!preview && <div className="dflex-jac" style={{color:"black"}}>
                <div className="gradient" style={{margin: "20px 0px",padding:'5px',borderBottom:"4.5px solid rgb(252, 81, 81)"}}> {project.projectName} </div>
            </div>}

            {project.videoURL && (
                <div className="dflex-jac" style={{ margin: '30px 0px' }}>
                    {project.videoType === 'instagram' ? (
                        <InstagramVideo key={project.videoURL} url={project.videoURL} />
                    ) : (
                        <iframe
                            width="78%"
                            style={{ aspectRatio: '16/9', maxWidth: '1200px' }}
                            src={youtubeEmbed(project.videoURL)}
                            title="YouTube video player"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                        />
                    )}
                </div>
            )}


            {(project.instagramURL || project.facebookURL) && (
                <div className="dflex-jac" style={{ margin: '10px 0 20px', gap: 16, flexWrap: 'wrap' }}>
                    {project.instagramURL && (
                        <a href={project.instagramURL} target="_blank" rel="noreferrer" style={{
                            display: 'inline-flex', alignItems: 'center', gap: 10,
                            background: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)',
                            color: '#fff', textDecoration: 'none',
                            padding: '12px 28px', borderRadius: 8,
                            fontWeight: 700, fontSize: '0.95rem', letterSpacing: '0.06em',
                            boxShadow: '0 4px 15px rgba(220,39,67,0.4)',
                        }}>
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                            </svg>
                            VIEW ON INSTAGRAM
                        </a>
                    )}
                    {project.facebookURL && (
                        <a href={project.facebookURL} target="_blank" rel="noreferrer" style={{
                            display: 'inline-flex', alignItems: 'center', gap: 10,
                            background: '#1877f2',
                            color: '#fff', textDecoration: 'none',
                            padding: '12px 28px', borderRadius: 8,
                            fontWeight: 700, fontSize: '0.95rem', letterSpacing: '0.06em',
                            boxShadow: '0 4px 15px rgba(24,119,242,0.4)',
                        }}>
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                            </svg>
                            VIEW ON FACEBOOK
                        </a>
                    )}
                </div>
            )}

            {preview ? <CaseStudy key={`story-${id}`} project={project} id={id}/> : <>
            <div className="dflex-jac" style={{flexDirection:"column"}} >
                <h3 style={{margin: "10px 0px 0px 0px",padding:'5px', color:"orange"}}> Site Details </h3>

                <div>
                    <p><b>Dimensions:</b> {project.dimensions}</p>
                    <p><b>Duration:</b> {project.duration} Months</p>
                    <p><b>Location:</b> {project.location}</p>
                </div>
            </div>

            <div className="dflex-jac" style={{ padding: "15px 10px",margin:"30px 3vw", flexDirection: "column", overflow: "auto" }}>
                <h2 style={{ color: "orange" }}>More Info on {project.projectName}</h2>
                {/* {project.description} */}
                <div
                    style={{width:"100%", border:"1px solid black", padding:"20px"}}
                    dangerouslySetInnerHTML={{ __html: project.description }}
                />
                </div>


            </>}
            {preview ? <ProjectGallery key={`gallery-${id}`} project={project} id={id}/> : <div className="dflex-jac mt-5">
                <WovenImageList images={project.images} />
            </div>}

            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 20px 56px' }}>
                <Link
                    to={preview ? "/projects?design=preview" : "/projects"}
                    style={{
                        display: 'inline-flex', alignItems: 'center', gap: 10,
                        background: '#1d1d1f', color: '#fff',
                        textDecoration: 'none',
                        padding: '12px 28px', borderRadius: 50,
                        fontWeight: 700, fontSize: '0.9rem', letterSpacing: '0.08em',
                    }}
                >
                    ← Back to Projects
                </Link>
            </div>
        </div>
    );
}
 
export default Project;
