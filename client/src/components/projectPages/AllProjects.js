import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Loader from 'react-js-loader';

const STATUS_LABELS = {
    all:         { label: 'All Projects', icon: '🏗️',  color: '#c8a96e', dark: '#1a1a1a' },
    in_progress: { label: 'In Progress',  icon: '⏳',  color: '#d97706', dark: '#7c3d00' },
    completed:   { label: 'Completed',    icon: '✅',  color: '#16a34a', dark: '#064e20' },
};

const AllProjects = () => {
    const [projects, setProjects] = useState([]);
    const [errorMessage, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        const getProjects = async () => {
            setLoading(true);
            try {
                const response = await fetch('/api/data/');
                if (!response.ok) {
                    const { error } = await response.json();
                    setError(error);
                } else {
                    const { projects } = await response.json();
                    // Sort by creation date newest first (backend already does this,
                    // but ensure it on client too)
                    const sorted = [...projects].sort(
                        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                    );
                    setProjects(sorted);
                }
            } catch (e) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        };
        getProjects();
    }, []);

    const filtered = filter === 'all'
        ? projects
        : projects.filter(p => p.status === filter);

    const getCount = (val) => val === 'all' ? projects.length : projects.filter(p => p.status === val).length;

    return (
        <div>
            {/* Section heading */}
            <div style={{ textAlign: 'center', padding: '40px 20px 8px' }}>
                <h2 style={{ fontWeight: 800, letterSpacing: '0.06em', fontSize: 'clamp(1.4rem, 3vw, 2rem)', margin: 0 }}>
                    OUR PROJECTS
                </h2>
                <div style={{ width: 60, height: 3, background: '#c8a96e', margin: '10px auto 0', borderRadius: 2 }} />
            </div>

            {/* Filter bar */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', padding: '28px 20px 20px', flexWrap: 'wrap' }}>
                {Object.entries(STATUS_LABELS).map(([val, { label, icon, color, dark }]) => {
                    const active = filter === val;
                    const count = getCount(val);
                    return (
                        <button key={val} onClick={() => setFilter(val)} style={{
                            display: 'flex', alignItems: 'center', gap: 8,
                            padding: '10px 24px',
                            borderRadius: 50,
                            border: `2px solid ${active ? color : '#ddd'}`,
                            background: active ? color : '#fff',
                            color: active ? '#fff' : '#555',
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            letterSpacing: '0.05em',
                            cursor: 'pointer',
                            boxShadow: active ? `0 4px 14px ${color}55` : '0 2px 6px rgba(0,0,0,0.08)',
                            transition: 'all 0.2s ease',
                        }}>
                            <span style={{ fontSize: '1rem' }}>{icon}</span>
                            {label}
                            <span style={{
                                background: active ? 'rgba(255,255,255,0.25)' : '#f0f0f0',
                                color: active ? '#fff' : '#777',
                                borderRadius: 20,
                                padding: '1px 9px',
                                fontSize: '0.75rem',
                                fontWeight: 800,
                                minWidth: 24,
                                textAlign: 'center',
                            }}>
                                {count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {loading ? (
                <div className="item dflex-jac" style={{ height: '70vh' }}>
                    <Loader type="box-rectangular" bgColor="black" color="red" size={100} />
                </div>
            ) : (
                <div className="grid-gallery">
                    {filtered.length > 0 ? filtered.map((project, index) => (
                        <div className="grid-item" key={project._id}>
                            <Link to={`/projects/${project._id}`} style={{ textDecoration: 'none' }}>
                                <div className="project-card">
                                    <div className="image-box">
                                        <img src={project.mainPicture} alt="project" />
                                        {/* Status badge */}
                                        <span style={{
                                            position: 'absolute',
                                            top: '10px',
                                            left: '10px',
                                            background: project.status === 'completed' ? '#16a34a' : '#d97706',
                                            color: '#fff',
                                            fontSize: '0.7rem',
                                            fontWeight: 700,
                                            padding: '3px 10px',
                                            borderRadius: '20px',
                                            letterSpacing: '0.06em',
                                            textTransform: 'uppercase',
                                        }}>
                                            {project.status === 'completed' ? '✓ Completed' : '⏳ In Progress'}
                                        </span>
                                    </div>
                                    <div className="content dflex-jac" style={{ flexDirection: 'column' }}>
                                        <h2 style={{ color: '#ffffff', margin: '0 0 6px' }}>{project.name}</h2>
                                        <p style={{ color: '#f5f5f7', margin: '0 0 10px' }}>{project.location}</p>
                                        <h5 style={{ color: '#c8a96e', margin: 0, fontWeight: 700, letterSpacing: '0.04em' }}>Click to view Project</h5>
                                    </div>
                                </div>
                            </Link>
                        </div>
                    )) : (
                        <div style={{ textAlign: 'center', padding: '60px 20px', width: '100%' }}>
                            <h4 style={{ color: '#888' }}>No {STATUS_LABELS[filter].label.toLowerCase()} found.</h4>
                        </div>
                    )}

                    {errorMessage && <h5 style={{ color: 'red', padding: '20px' }}>{errorMessage}</h5>}
                </div>
            )}
        </div>
    );
};

export default AllProjects;
