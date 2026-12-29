import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import { adminAuthHeaders } from '../../utils/adminAuth';
import { usePhotoLabels } from './PhotoService';

const GOLD = '#c8a96e';

const STATUS_LABELS = {
    in_progress: { label: 'In Progress', color: '#d97706', bg: '#fff7ed' },
    completed: { label: 'Completed', color: '#16a34a', bg: '#f0fdf4' },
};

const emptyEditForm = {
    name: '',
    location: '',
    dimensions: '',
    duration: '',
    status: 'in_progress',
};

const ManageProjects = () => {
    const labels = usePhotoLabels();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState('all');
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState(emptyEditForm);
    const [savingId, setSavingId] = useState(null);

    const [searchParams, setSearchParams] = useSearchParams();
    const [addingImagesId, setAddingImagesId] = useState(null);
    const [pendingFiles, setPendingFiles] = useState([]);
    const [uploadingId, setUploadingId] = useState(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const projectRefs = useRef({});

    const token = () => JSON.parse(localStorage.getItem('user'))?.token;

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/data/');
            if (res.ok) {
                const { projects: data } = await res.json();
                setProjects(data || []);
            } else {
                const { error } = await res.json();
                toast.error(error || 'Failed to load projects');
            }
        } catch (e) {
            toast.error(e.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchProjects(); }, []);

    useEffect(() => {
        const targetId = searchParams.get('addImages');
        if (!targetId || loading || projects.length === 0) return;
        if (!projects.some((p) => p._id === targetId)) return;
        setAddingImagesId(targetId);
        setFilter('all');
        const timer = setTimeout(() => {
            projectRefs.current[targetId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
        setSearchParams({}, { replace: true });
        return () => clearTimeout(timer);
    }, [projects, loading, searchParams, setSearchParams]);

    const addPendingFiles = (incoming) => {
        const imageFiles = Array.from(incoming || []).filter((file) => file.type.startsWith('image/'));
        if (imageFiles.length === 0) return toast.warn('Please select image files only');
        setPendingFiles((prev) => {
            const existing = new Set(prev.map((f) => `${f.name}-${f.size}-${f.lastModified}`));
            return [...prev, ...imageFiles.filter((f) => !existing.has(`${f.name}-${f.size}-${f.lastModified}`))];
        });
    };

    const openAddImages = (projectId) => {
        if (addingImagesId === projectId) {
            closeAddImages();
            return;
        }
        setAddingImagesId(projectId);
        setPendingFiles([]);
        setIsDragOver(false);
        setEditingId(null);
    };

    const closeAddImages = () => {
        if (uploadingId) return;
        setAddingImagesId(null);
        setPendingFiles([]);
        setIsDragOver(false);
    };

    const handleUploadImages = async (projectId) => {
        if (pendingFiles.length === 0) return toast.warn('Select at least one image');
        const BATCH = 20;
        try {
            setUploadingId(projectId);
            let latestImages = null;
            let uploadedCount = 0;
            toast.loading(`Uploading 0 / ${pendingFiles.length} images...`);
            for (let i = 0; i < pendingFiles.length; i += BATCH) {
                const batch = pendingFiles.slice(i, i + BATCH);
                const formData = new FormData();
                formData.append('photoLabels', labels.batch(batch));
                batch.forEach((file) => formData.append('file', file));
                const res = await fetch(`/api/data/add-photos/${projectId}`, {
                    method: 'POST',
                    headers: adminAuthHeaders(),
                    body: formData,
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Upload failed');
                uploadedCount += data.count || batch.length;
                latestImages = data.images;
                toast.dismiss();
                toast.loading(`Uploading ${Math.min(i + batch.length, pendingFiles.length)} / ${pendingFiles.length} images...`);
            }
            toast.dismiss();
            toast.success(`${uploadedCount} photo(s) added successfully`);
            if (latestImages) {
                setProjects((prev) => prev.map((p) => (
                    p._id === projectId ? { ...p, images: latestImages } : p
                )));
            }
            setPendingFiles([]);
        } catch (e) {
            toast.dismiss();
            toast.error(e.message);
        } finally {
            setUploadingId(null);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete project "${name}"? This cannot be undone.`)) return;
        try {
            const res = await fetch(`/api/data/project/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token()}` },
            });
            if (res.ok) {
                const { cleanupWarning } = await res.json();
                if (cleanupWarning) toast.warn(cleanupWarning);
                else toast.success('Project deleted');
                setProjects((prev) => prev.filter((p) => p._id !== id));
                if (editingId === id) {
                    setEditingId(null);
                    setEditForm(emptyEditForm);
                }
            } else {
                const { error } = await res.json();
                toast.error(error || 'Delete failed');
            }
        } catch (e) {
            toast.error(e.message);
        }
    };

    const startEditing = (project) => {
        setAddingImagesId(null);
        setPendingFiles([]);
        setEditingId(project._id);
        setEditForm({
            name: project.name || '',
            location: project.location || '',
            dimensions: project.dimensions || '',
            duration: project.duration ?? '',
            status: project.status || 'in_progress',
        });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditForm(emptyEditForm);
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleUpdateProject = async (projectId) => {
        if (!editForm.name.trim()) return toast.warn('Project name is required');
        if (!editForm.location.trim()) return toast.warn('Location is required');
        if (!editForm.dimensions.trim()) return toast.warn('Dimensions are required');
        if (!editForm.duration || Number(editForm.duration) <= 0) {
            return toast.warn('Duration must be a valid number');
        }

        try {
            setSavingId(projectId);
            const res = await fetch(`/api/data/update-project/${projectId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token()}`,
                },
                body: JSON.stringify({
                    name: editForm.name.trim(),
                    location: editForm.location.trim(),
                    dimensions: editForm.dimensions.trim(),
                    duration: Number(editForm.duration),
                    status: editForm.status,
                }),
            });

            if (res.ok) {
                const { project } = await res.json();
                toast.success('Project updated successfully');
                setProjects((prev) => prev.map((p) => (p._id === projectId ? { ...p, ...project } : p)));
                cancelEditing();
            } else {
                const { error } = await res.json();
                toast.error(error || 'Update failed');
            }
        } catch (e) {
            toast.error(e.message);
        } finally {
            setSavingId(null);
        }
    };

    const filtered = filter === 'all'
        ? projects
        : projects.filter((p) => p.status === filter);

    const getCount = (val) => val === 'all'
        ? projects.length
        : projects.filter((p) => p.status === val).length;

    return (
        <div className="container mt-4 mb-5">
            <h2 style={{ borderBottom: `3px solid ${GOLD}`, paddingBottom: 8, marginBottom: 28 }}>
                Manage Projects
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: 20, maxWidth: 1140, marginBottom: 36 }}>
                {[
                    {
                        title: 'Add Project', path: '/admin/add-project', button: '+ Add New Project',
                        description: <>Create a project first, then use <strong>Add Images</strong> on that project to upload gallery photos.</>,
                    },
                    {
                        title: 'Add Walkthrough', path: '/admin/tours', button: '+ Add Walkthrough',
                        description: 'Add a standalone 360° walkthrough with a title and a Kuula link. No project is required.',
                    },
                ].map(({ title, path, button, description }) => (
                    <div key={path} style={{ background: '#f8f5f0', borderRadius: 8, padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <h5 style={{ marginBottom: 0 }}>{title}</h5>
                        <p style={{ margin: 0, color: '#666', fontSize: '0.9rem', lineHeight: 1.5 }}>{description}</p>
                        <Link to={path} className="btn btn-warning" style={{ fontWeight: 700, alignSelf: 'flex-start', marginTop: 'auto' }}>
                            {button}
                        </Link>
                    </div>
                ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
                {[
                    { val: 'all', label: 'All Projects' },
                    { val: 'in_progress', label: 'In Progress' },
                    { val: 'completed', label: 'Completed' },
                ].map(({ val, label }) => {
                    const active = filter === val;
                    return (
                        <button
                            key={val}
                            type="button"
                            onClick={() => setFilter(val)}
                            style={{
                                padding: '8px 18px',
                                borderRadius: 999,
                                border: `2px solid ${active ? GOLD : '#ddd'}`,
                                background: active ? GOLD : '#fff',
                                color: active ? '#fff' : '#555',
                                fontWeight: 700,
                                fontSize: '0.82rem',
                                cursor: 'pointer',
                            }}
                        >
                            {label} ({getCount(val)})
                        </button>
                    );
                })}
            </div>

            <h5 style={{ marginBottom: 16 }}>Current Projects ({filtered.length})</h5>
            {loading && <p>Loading...</p>}
            {!loading && filtered.length === 0 && (
                <p style={{ color: '#888' }}>No projects found.</p>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {filtered.map((project) => {
                    const status = STATUS_LABELS[project.status] || STATUS_LABELS.in_progress;
                    const isEditing = editingId === project._id;

                    return (
                        <div
                            key={project._id}
                            ref={(el) => { projectRefs.current[project._id] = el; }}
                            style={{
                                background: '#fff',
                                border: `1px solid ${isEditing || addingImagesId === project._id ? GOLD : '#e0d9d0'}`,
                                borderRadius: 10,
                                padding: 20,
                                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                            }}
                        >
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '140px 1fr',
                                gap: 20,
                                alignItems: 'start',
                            }}>
                                {project.mainPicture ? (
                                    <img
                                        src={project.mainPicture}
                                        alt={project.name}
                                        style={{
                                            width: '100%',
                                            height: 100,
                                            objectFit: 'cover',
                                            borderRadius: 8,
                                            border: '1px solid #eee',
                                        }}
                                    />
                                ) : (
                                    <div style={{
                                        width: '100%',
                                        height: 100,
                                        borderRadius: 8,
                                        background: '#f0f0f0',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#aaa',
                                        fontSize: '0.8rem',
                                    }}>
                                        No image
                                    </div>
                                )}

                                <div>
                                    {!isEditing ? (
                                        <>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                                                <h6 style={{ margin: 0, fontWeight: 800, color: '#1d1d1f' }}>{project.name}</h6>
                                                <span style={{
                                                    fontSize: '0.72rem',
                                                    fontWeight: 700,
                                                    padding: '3px 10px',
                                                    borderRadius: 999,
                                                    color: status.color,
                                                    background: status.bg,
                                                }}>
                                                    {status.label}
                                                </span>
                                                {project.featured && (
                                                    <span style={{
                                                        fontSize: '0.72rem',
                                                        fontWeight: 700,
                                                        padding: '3px 10px',
                                                        borderRadius: 999,
                                                        color: GOLD,
                                                        background: '#faf6ee',
                                                    }}>
                                                        Featured
                                                    </span>
                                                )}
                                            </div>
                                            <p style={{ margin: '0 0 4px', color: '#666', fontSize: '0.88rem' }}>
                                                {project.location} · {project.dimensions}
                                            </p>
                                            <p style={{ margin: '0 0 12px', color: '#999', fontSize: '0.82rem' }}>
                                                Duration: {project.duration} months · {project.images?.length || 0} gallery image(s)
                                            </p>
                                        </>
                                    ) : (
                                        <div style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                                            gap: 12,
                                            marginBottom: 12,
                                        }}>
                                            <div>
                                                <label style={{ fontWeight: 600, fontSize: '0.82rem' }}>Project Name *</label>
                                                <input
                                                    className="form-control mt-1"
                                                    name="name"
                                                    value={editForm.name}
                                                    onChange={handleEditChange}
                                                />
                                            </div>
                                            <div>
                                                <label style={{ fontWeight: 600, fontSize: '0.82rem' }}>Location *</label>
                                                <input
                                                    className="form-control mt-1"
                                                    name="location"
                                                    value={editForm.location}
                                                    onChange={handleEditChange}
                                                />
                                            </div>
                                            <div>
                                                <label style={{ fontWeight: 600, fontSize: '0.82rem' }}>Dimensions *</label>
                                                <input
                                                    className="form-control mt-1"
                                                    name="dimensions"
                                                    value={editForm.dimensions}
                                                    onChange={handleEditChange}
                                                />
                                            </div>
                                            <div>
                                                <label style={{ fontWeight: 600, fontSize: '0.82rem' }}>Duration (months) *</label>
                                                <input
                                                    className="form-control mt-1"
                                                    type="number"
                                                    min="1"
                                                    name="duration"
                                                    value={editForm.duration}
                                                    onChange={handleEditChange}
                                                />
                                            </div>
                                            <div>
                                                <label style={{ fontWeight: 600, fontSize: '0.82rem' }}>Status *</label>
                                                <select
                                                    className="form-control mt-1"
                                                    name="status"
                                                    value={editForm.status}
                                                    onChange={handleEditChange}
                                                >
                                                    <option value="in_progress">In Progress</option>
                                                    <option value="completed">Completed</option>
                                                </select>
                                            </div>
                                        </div>
                                    )}

                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                                        {!isEditing ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => startEditing(project)}
                                                    style={{
                                                        background: GOLD,
                                                        color: '#fff',
                                                        border: 'none',
                                                        borderRadius: 4,
                                                        padding: '6px 12px',
                                                        cursor: 'pointer',
                                                        fontSize: '0.78rem',
                                                        fontWeight: 700,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 4,
                                                    }}
                                                >
                                                    <EditIcon fontSize="small" /> Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => openAddImages(project._id)}
                                                    style={{
                                                        background: addingImagesId === project._id ? '#1d1d1f' : '#fff',
                                                        color: addingImagesId === project._id ? '#fff' : '#1d1d1f',
                                                        border: `1.5px solid ${addingImagesId === project._id ? '#1d1d1f' : GOLD}`,
                                                        borderRadius: 4,
                                                        padding: '6px 12px',
                                                        cursor: 'pointer',
                                                        fontSize: '0.78rem',
                                                        fontWeight: 700,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 4,
                                                    }}
                                                >
                                                    <AddPhotoAlternateIcon fontSize="small" /> Add Images
                                                </button>
                                                <Link
                                                    to={`/projects/${project._id}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    style={{ fontSize: '0.82rem', fontWeight: 700, color: GOLD, alignSelf: 'center' }}
                                                >
                                                    View on site
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(project._id, project.name)}
                                                    style={{
                                                        background: '#dc2626',
                                                        color: '#fff',
                                                        border: 'none',
                                                        borderRadius: 4,
                                                        padding: '6px 12px',
                                                        cursor: 'pointer',
                                                        fontSize: '0.78rem',
                                                        fontWeight: 700,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 4,
                                                    }}
                                                >
                                                    <DeleteIcon fontSize="small" /> Delete
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    type="button"
                                                    className="btn btn-warning"
                                                    disabled={savingId === project._id}
                                                    onClick={() => handleUpdateProject(project._id)}
                                                    style={{ fontWeight: 700, fontSize: '0.82rem' }}
                                                >
                                                    {savingId === project._id ? 'Updating...' : 'Update Project'}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary"
                                                    disabled={savingId === project._id}
                                                    onClick={cancelEditing}
                                                    style={{ fontWeight: 700, fontSize: '0.82rem' }}
                                                >
                                                    Cancel
                                                </button>
                                                <Link
                                                    to={`/admin/add-photos/${project._id}`}
                                                    style={{ fontSize: '0.82rem', fontWeight: 700, color: '#555', alignSelf: 'center' }}
                                                >
                                                    Open full photo manager →
                                                </Link>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {addingImagesId === project._id && (
                                <div style={{
                                    marginTop: 18,
                                    paddingTop: 18,
                                    borderTop: '1px solid #eee',
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
                                        <div>
                                            <h6 style={{ margin: 0, fontWeight: 800 }}>Add gallery images</h6>
                                            <p style={{ margin: '4px 0 0', color: '#666', fontSize: '0.85rem' }}>
                                                Upload photos after creating the project. They appear on the project page gallery.
                                            </p>
                                        </div>
                                        <Link
                                            to={`/admin/add-photos/${project._id}`}
                                            style={{ fontSize: '0.82rem', fontWeight: 700, color: GOLD }}
                                        >
                                            Replace main image / reorder →
                                        </Link>
                                    </div>

                                    {(project.images || []).length > 0 && (
                                        <div style={{
                                            display: 'flex',
                                            gap: 8,
                                            overflowX: 'auto',
                                            paddingBottom: 12,
                                            marginBottom: 8,
                                        }}>
                                            {project.images.slice(0, 10).map((img) => (
                                                <img
                                                    key={img}
                                                    src={img}
                                                    alt=""
                                                    style={{
                                                        width: 72,
                                                        height: 56,
                                                        objectFit: 'cover',
                                                        borderRadius: 6,
                                                        border: '1px solid #eee',
                                                        flexShrink: 0,
                                                    }}
                                                />
                                            ))}
                                            {project.images.length > 10 && (
                                                <span style={{ alignSelf: 'center', fontSize: '0.8rem', color: '#888' }}>
                                                    +{project.images.length - 10} more
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    <div
                                        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                                        onDragLeave={() => setIsDragOver(false)}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setIsDragOver(false);
                                            addPendingFiles(e.dataTransfer.files);
                                        }}
                                        style={{
                                            padding: '22px 16px',
                                            borderRadius: 10,
                                            border: `2px dashed ${isDragOver ? GOLD : '#d8d0c4'}`,
                                            background: isDragOver ? '#faf6ee' : '#fafafa',
                                            textAlign: 'center',
                                        }}
                                    >
                                        <p style={{ margin: '0 0 8px', fontWeight: 700, color: '#444' }}>
                                            Drag & drop images here
                                        </p>
                                        <p style={{ margin: '0 0 12px', color: '#888', fontSize: '0.82rem' }}>or</p>
                                        <label
                                            htmlFor={`manage-gallery-${project._id}`}
                                            className="btn btn-outline-warning"
                                            style={{ fontWeight: 700, cursor: uploadingId ? 'not-allowed' : 'pointer' }}
                                        >
                                            Choose Images
                                        </label>
                                        <input
                                            id={`manage-gallery-${project._id}`}
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            disabled={Boolean(uploadingId)}
                                            onChange={(e) => {
                                                addPendingFiles(e.target.files);
                                                e.target.value = '';
                                            }}
                                            style={{ display: 'none' }}
                                        />
                                    </div>

                                    {pendingFiles.length > 0 && (
                                        <div style={{ marginTop: 14 }}>
                                            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                                                <strong>{pendingFiles.length} image(s) selected</strong>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-secondary"
                                                    disabled={Boolean(uploadingId)}
                                                    onClick={() => setPendingFiles([])}
                                                >
                                                    Clear
                                                </button>
                                            </div>
                                            <div style={{
                                                display: 'grid',
                                                gridTemplateColumns: 'repeat(auto-fill, minmax(88px, 1fr))',
                                                gap: 8,
                                            }}>
                                                {pendingFiles.map((file, index) => (
                                                    <div key={`${file.name}-${file.lastModified}-${index}`} style={{ position: 'relative' }}>
                                                        <img
                                                            src={URL.createObjectURL(file)}
                                                            alt={file.name}
                                                            style={{
                                                                width: '100%',
                                                                height: 72,
                                                                objectFit: 'cover',
                                                                borderRadius: 6,
                                                                border: '1px solid #ddd',
                                                                display: 'block',
                                                            }}
                                                        />
                                                        <button
                                                            type="button"
                                                            disabled={Boolean(uploadingId)}
                                                            onClick={() => setPendingFiles((prev) => prev.filter((_, i) => i !== index))}
                                                            style={{
                                                                position: 'absolute',
                                                                top: 4,
                                                                right: 4,
                                                                background: '#dc2626',
                                                                color: '#fff',
                                                                border: 'none',
                                                                borderRadius: 4,
                                                                width: 22,
                                                                height: 22,
                                                                fontWeight: 800,
                                                                cursor: 'pointer',
                                                                lineHeight: 1,
                                                            }}
                                                        >
                                                            ×
                                                        </button>
                                                        {labels.picker(file, Boolean(uploadingId))}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                                        <button
                                            type="button"
                                            className="btn btn-warning"
                                            disabled={Boolean(uploadingId) || pendingFiles.length === 0}
                                            onClick={() => handleUploadImages(project._id)}
                                            style={{ fontWeight: 700 }}
                                        >
                                            {uploadingId === project._id
                                                ? 'Uploading...'
                                                : `Upload ${pendingFiles.length || ''} Image${pendingFiles.length === 1 ? '' : 's'}`}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            disabled={Boolean(uploadingId)}
                                            onClick={closeAddImages}
                                            style={{ fontWeight: 700 }}
                                        >
                                            Done
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ManageProjects;
