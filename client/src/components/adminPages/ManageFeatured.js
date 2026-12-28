import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

const GOLD = '#c8a96e';

const ManageFeatured = () => {
    const [all, setAll]         = useState([]);   /* all projects from server */
    const [featured, setFeatured] = useState([]); /* ordered featured list */
    const [loading, setLoading] = useState(false);
    const [saving, setSaving]   = useState(false);

    /* drag state */
    const dragIdx = useRef(null);

    const token = () => JSON.parse(localStorage.getItem('user'))?.token;

    useEffect(() => {
        setLoading(true);
        fetch('/api/data/')
            .then(r => r.json())
            .then(({ projects }) => {
                const sorted = (projects || []).sort(
                    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                );
                setAll(sorted);
                /* seed featured list from server data, sorted by featuredOrder */
                setFeatured(
                    sorted
                        .filter(p => p.featured)
                        .sort((a, b) => (a.featuredOrder || 0) - (b.featuredOrder || 0))
                );
            })
            .catch(e => toast.error(e.message))
            .finally(() => setLoading(false));
    }, []);

    /* Add a project to the featured list */
    const addFeatured = (project) => {
        if (featured.length >= 5) return toast.warn('Maximum 5 projects can be featured');
        if (featured.find(p => p._id === project._id)) return;
        setFeatured(prev => [...prev, project]);
    };

    /* Remove from featured list */
    const removeFeatured = (id) => {
        setFeatured(prev => prev.filter(p => p._id !== id));
    };

    /* ── Drag handlers ── */
    const onDragStart = (idx) => { dragIdx.current = idx; };

    const onDragOver = (e, idx) => {
        e.preventDefault();
        if (dragIdx.current === null || dragIdx.current === idx) return;
        setFeatured(prev => {
            const next = [...prev];
            const [dragged] = next.splice(dragIdx.current, 1);
            next.splice(idx, 0, dragged);
            dragIdx.current = idx;
            return next;
        });
    };

    const onDragEnd = () => { dragIdx.current = null; };

    /* ── Arrow move ── */
    const moveUp   = (i) => { if (i === 0) return; setFeatured(p => { const n=[...p]; [n[i-1],n[i]]=[n[i],n[i-1]]; return n; }); };
    const moveDown = (i) => { if (i === featured.length-1) return; setFeatured(p => { const n=[...p]; [n[i],n[i+1]]=[n[i+1],n[i]]; return n; }); };

    /* Save all featured projects with their positions */
    const saveAll = async () => {
        setSaving(true);
        try {
            /* 1. Mark current featured projects with their order */
            const featuredIds = featured.map(p => p._id);

            /* 2. Un-feature all projects that were previously featured but now removed */
            const previouslyFeatured = all.filter(p => p.featured && !featuredIds.includes(p._id));
            await Promise.all(
                previouslyFeatured.map(p =>
                    fetch(`/api/data/feature/${p._id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
                        body: JSON.stringify({ featured: false, featuredOrder: 0 }),
                    })
                )
            );

            /* 3. Feature selected projects with their new order */
            await Promise.all(
                featured.map((p, i) =>
                    fetch(`/api/data/feature/${p._id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
                        body: JSON.stringify({ featured: true, featuredOrder: i + 1 }),
                    })
                )
            );

            /* Update local `all` to reflect saved state */
            setAll(prev => prev.map(p => {
                const idx = featuredIds.indexOf(p._id);
                if (idx !== -1) return { ...p, featured: true, featuredOrder: idx + 1 };
                return { ...p, featured: false, featuredOrder: 0 };
            }));

            toast.success('Showcase updated!');
        } catch (e) {
            toast.error(e.message);
        } finally {
            setSaving(false);
        }
    };

    const unfeaturedProjects = all.filter(p => !featured.find(f => f._id === p._id));

    return (
        <div className="container mt-4 mb-5">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 6 }}>
                <h2 style={{ borderBottom: `3px solid ${GOLD}`, paddingBottom: 8, margin: 0 }}>
                    ⭐ Featured Showcase
                </h2>
                <button
                    onClick={saveAll}
                    disabled={saving}
                    style={{
                        background: GOLD, color: '#fff', border: 'none',
                        borderRadius: 8, padding: '10px 28px',
                        fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer',
                        opacity: saving ? 0.7 : 1,
                    }}
                >
                    {saving ? 'Saving…' : '✓ Save Showcase'}
                </button>
            </div>
            <p style={{ color: '#666', marginBottom: 24, fontSize: '0.88rem' }}>
                Drag cards to reorder · max 5 projects · click <strong>×</strong> to remove · click <strong>+</strong> below to add
            </p>

            {loading && <p>Loading projects…</p>}

            {/* ── FEATURED BOARD ── */}
            <div style={{
                minHeight: 110,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 14,
                padding: 16,
                borderRadius: 12,
                border: `2px dashed ${featured.length ? GOLD : '#ddd'}`,
                background: featured.length ? '#fffbf0' : '#fafafa',
                marginBottom: 32,
                alignItems: 'flex-start',
                transition: 'border-color 0.3s',
            }}>
                {featured.length === 0 && (
                    <p style={{ color: '#bbb', margin: 'auto', fontSize: '0.88rem' }}>
                        No projects featured yet — add from the list below
                    </p>
                )}
                {featured.map((p, i) => (
                    <div
                        key={p._id}
                        draggable
                        onDragStart={() => onDragStart(i)}
                        onDragOver={(e) => onDragOver(e, i)}
                        onDragEnd={onDragEnd}
                        style={{
                            width: 150,
                            borderRadius: 10,
                            border: `2px solid ${GOLD}`,
                            background: '#fff',
                            boxShadow: '0 2px 10px rgba(200,169,110,0.18)',
                            overflow: 'hidden',
                            cursor: 'grab',
                            position: 'relative',
                            userSelect: 'none',
                        }}
                    >
                        {/* Position badge */}
                        <div style={{
                            position: 'absolute', top: 6, left: 6,
                            background: GOLD, color: '#fff',
                            borderRadius: '50%', width: 22, height: 22,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '0.72rem', fontWeight: 800, zIndex: 2,
                        }}>
                            {i + 1}
                        </div>

                        {/* Remove button */}
                        <button
                            onClick={() => removeFeatured(p._id)}
                            title="Remove"
                            style={{
                                position: 'absolute', top: 5, right: 5,
                                background: 'rgba(0,0,0,0.55)', color: '#fff',
                                border: 'none', borderRadius: '50%',
                                width: 22, height: 22, cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.85rem', fontWeight: 700, lineHeight: 1, zIndex: 2,
                            }}
                        >×</button>

                        {/* Image */}
                        <img
                            src={p.mainPicture} alt={p.name}
                            style={{ width: '100%', height: 90, objectFit: 'cover', display: 'block' }}
                        />

                        {/* Name */}
                        <div style={{ padding: '7px 8px 6px' }}>
                            <div style={{ fontWeight: 700, fontSize: '0.78rem', color: '#1d1d1f', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {p.name}
                            </div>
                            <div style={{ fontSize: '0.68rem', color: '#999', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {p.location}
                            </div>
                        </div>

                        {/* Move buttons */}
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, padding: '0 8px 8px' }}>
                            <button
                                onClick={() => moveUp(i)}
                                disabled={i === 0}
                                title="Move left"
                                style={{
                                    flex: 1, padding: '4px 0', fontSize: '0.85rem',
                                    background: i === 0 ? '#f0f0f0' : '#1d1d1f',
                                    color: i === 0 ? '#ccc' : '#fff',
                                    border: 'none', borderRadius: 5,
                                    cursor: i === 0 ? 'not-allowed' : 'pointer', fontWeight: 700,
                                }}
                            >← </button>
                            <button
                                onClick={() => moveDown(i)}
                                disabled={i === featured.length - 1}
                                title="Move right"
                                style={{
                                    flex: 1, padding: '4px 0', fontSize: '0.85rem',
                                    background: i === featured.length - 1 ? '#f0f0f0' : '#1d1d1f',
                                    color: i === featured.length - 1 ? '#ccc' : '#fff',
                                    border: 'none', borderRadius: 5,
                                    cursor: i === featured.length - 1 ? 'not-allowed' : 'pointer', fontWeight: 700,
                                }}
                            > →</button>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── ALL OTHER PROJECTS ── */}
            <h5 style={{ marginBottom: 12, color: '#444' }}>
                All Projects
                <span style={{ color: '#999', fontWeight: 400, fontSize: '0.82rem', marginLeft: 8 }}>
                    — click + to add to showcase
                </span>
            </h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {unfeaturedProjects.map(p => (
                    <div key={p._id} style={{
                        display: 'flex', alignItems: 'center', gap: 14,
                        padding: '10px 14px', borderRadius: 9,
                        background: '#fafafa', border: '1.5px solid #e8e8e8',
                        flexWrap: 'wrap',
                    }}>
                        <img src={p.mainPicture} alt={p.name}
                            style={{ width: 68, height: 44, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 120 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1d1d1f' }}>{p.name}</div>
                            <div style={{ fontSize: '0.72rem', color: '#999' }}>{p.location}</div>
                        </div>
                        <button
                            onClick={() => addFeatured(p)}
                            disabled={featured.length >= 5}
                            title="Add to showcase"
                            style={{
                                background: featured.length >= 5 ? '#eee' : GOLD,
                                color: featured.length >= 5 ? '#bbb' : '#fff',
                                border: 'none', borderRadius: 7,
                                padding: '6px 16px', fontWeight: 700,
                                fontSize: '0.82rem', cursor: featured.length >= 5 ? 'not-allowed' : 'pointer',
                            }}
                        >
                            + Add
                        </button>
                    </div>
                ))}
                {!loading && unfeaturedProjects.length === 0 && all.length > 0 && (
                    <p style={{ color: '#aaa', fontSize: '0.85rem' }}>All projects are featured.</p>
                )}
            </div>
        </div>
    );
};

export default ManageFeatured;
