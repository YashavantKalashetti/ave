import { SavedComparison } from './ComparisonEditor';
import { adminAuthHeaders } from '../../utils/adminAuth';
import React, { useEffect, useState } from 'react';
import DeleteIcon from '@mui/icons-material/Delete';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { stages } from '../PortfolioPreview';
import { SavedCategory, usePhotoLabels } from './PhotoService';
import { ProjectTourEditor } from '../Tours';
import Loader from 'react-js-loader';
import WovenImageList from '../projectPages/PhotoGrid';
import ReactQuill from 'react-quill-new';
import 'quill/dist/quill.snow.css';

function StageEditor({ project, onSaved }) {
    const [choices, setChoices] = useState(() => stages.map((_, i) => project.stagePhotos?.[i] || ''));
    const [saving, setSaving] = useState(false);
    const images = project.images || [];
    const selected = choices.map(url => images.includes(url) ? url : '');
    const save = async () => {
        setSaving(true);
        try {
            const res = await fetch(`/api/data/stage-photos/${project._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify({ stagePhotos: selected })
            });
            const data = await res.json();
            if (!res.ok) return toast.error(data.error || 'Unable to save stages');
            onSaved(data.stagePhotos);
            toast.success('Project stages saved');
        } catch {
            toast.error('Could not save project stages. Please retry.');
        } finally {
            setSaving(false);
        }
    };
    return <section className="my-4">
        <h3>Construction timeline</h3>
        <p>Upload photos to the project gallery below, then assign each photo to a stage. Site preparation and handover form the before-and-after comparison. Empty stages stay hidden.</p>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(165px,100%),1fr))',gap:16}}>
            {stages.map((stage,i) => <label key={stage}>{stage}
                <select className="form-select my-2" disabled={saving} value={selected[i]} onChange={e => {
                    const url = e.target.value;
                    setChoices(selected.map((old,j) => i === j ? url : old));
                }}>
                    <option value="">No photo</option>
                    {images.map((url,j) => <option key={url} value={url} disabled={selected.includes(url) && selected[i] !== url}>Photo {j+1}</option>)}
                </select>
                {selected[i] && <img src={selected[i].replace('http://res.cloudinary.com/', 'https://res.cloudinary.com/')}
                    alt={stage} style={{width:'100%',height:150,objectFit:'contain'}}/>}
            </label>)}
        </div>
        <button type="button" className="btn btn-dark mt-3" disabled={saving} onClick={save}>{saving ? 'Saving…' : 'Save stages'}</button>
    </section>;
}
const quillModules = {
    toolbar: [
        ['bold', 'italic', 'underline', 'strike'],
        ['blockquote'],
        [{ header: 1 }, { header: 2 }],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ size: ['small', false, 'large', 'huge'] }],
        [{ color: [] }, { background: [] }],
        [{ align: [] }],
        ['link'],
        ['clean'],
    ],
};

const quillFormats = [
    'header', 'size', 'bold', 'italic', 'underline', 'strike',
    'blockquote', 'list', 'link', 'color', 'background', 'align',
];

function FileUpload() {
    const { id } = useParams();
    const labels = usePhotoLabels();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [files, setFiles] = useState([]);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
    const [isDragOver, setIsDragOver] = useState(false);

    const UPLOAD_BATCH_SIZE = 20;

    const [newMainPic, setNewMainPic] = useState(null);
    const [mainPicLoading, setMainPicLoading] = useState(false);

    const [description, setDescription] = useState('');
    const [descLoading, setDescLoading] = useState(false);

    const [instagramURL, setInstagramURL] = useState('');
    const [instaLoading, setInstaLoading] = useState(false);

    const [facebookURL, setFacebookURL] = useState('');
    const [fbLoading, setFbLoading] = useState(false);

    const [videoURL, setVideoURL] = useState('');
    const [videoType, setVideoType] = useState('youtube');
    const [videoLoading, setVideoLoading] = useState(false);

    const [status, setStatus] = useState('in_progress');
    const [statusLoading, setStatusLoading] = useState(false);

    const [projectDetails, setProjectDetails] = useState({
        name: '',
        location: '',
        dimensions: '',
        duration: '',
    });
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [draggingIndex, setDraggingIndex] = useState(null);
    const [dragOverIndex, setDragOverIndex] = useState(null);
    const [orderSaving, setOrderSaving] = useState(false);


    const fetchProject = async () => {
        try {
            setLoading(true);
            setError('');
            const res = await fetch(`/api/data/${id}`);
            if (res.ok) {
                const { project } = await res.json();
                setProject(project);
                setVideoURL(project.videoURL || '');
                setVideoType(project.videoType || 'youtube');
                setStatus(project.status || 'in_progress');
                setDescription(project.description || '');
                setInstagramURL(project.instagramURL || '');
                setFacebookURL(project.facebookURL || '');
                setProjectDetails({
                    name: project.name || '',
                    location: project.location || '',
                    dimensions: project.dimensions || '',
                    duration: project.duration ?? '',
                });
            } else {
                const { error } = await res.json();
                setError(error);
            }
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchProject(); }, [id]); // eslint-disable-line

    const handleUpdateFacebook = async () => {
        try {
            setFbLoading(true);
            const res = await fetch(`/api/data/update-facebook/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify({ facebookURL }),
            });
            if (res.ok) { toast.success('Facebook URL updated'); }
            else { const { error } = await res.json(); toast.error(error || 'Update failed'); }
        } catch (e) { toast.error(e.message); }
        finally { setFbLoading(false); }
    };

    const handleUpdateInstagram = async () => {
        try {
            setInstaLoading(true);
            const res = await fetch(`/api/data/update-instagram/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify({ instagramURL }),
            });
            if (res.ok) { toast.success('Instagram URL updated'); }
            else { const { error } = await res.json(); toast.error(error || 'Update failed'); }
        } catch (e) { toast.error(e.message); }
        finally { setInstaLoading(false); }
    };

    const handleUpdateDescription = async () => {
        if (!description.trim()) return toast.warn('Description cannot be empty');
        try {
            setDescLoading(true);
            const res = await fetch(`/api/data/update-description/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify({ description }),
            });
            if (res.ok) { toast.success('Description updated'); }
            else { const { error } = await res.json(); toast.error(error || 'Update failed'); }
        } catch (e) { toast.error(e.message); }
        finally { setDescLoading(false); }
    };

    const handleUpdateMainPicture = async (e) => {
        e.preventDefault();
        if (!newMainPic) return toast.warn('Select an image first');
        const formData = new FormData();
        formData.append('mainPicture', newMainPic);
        formData.append('mainService', labels.read(newMainPic));
        try {
            setMainPicLoading(true);
            toast.loading('Uploading...');
            const res = await fetch(`/api/data/update-main-picture/${id}`, {
                method: 'PATCH',
                headers: { ...adminAuthHeaders() },
                body: formData,
            });
            toast.dismiss();
            if (res.ok) {
                const { mainPicture, photoServices, cleanupWarning } = await res.json();
                if (cleanupWarning) toast.warn(cleanupWarning);
                else toast.success('Main image updated');
                setProject(p => ({ ...p, mainPicture, photoServices }));
                setNewMainPic(null);
            } else {
                const { error } = await res.json();
                toast.error(error || 'Upload failed');
            }
        } catch (e) {
            toast.dismiss();
            toast.error(e.message);
        } finally {
            setMainPicLoading(false);
        }
    };

    const addFiles = (incoming) => {
        const imageFiles = Array.from(incoming).filter((file) => file.type.startsWith('image/'));
        if (imageFiles.length === 0) return toast.warn('Please select image files only');
        setFiles((prev) => {
            const existing = new Set(prev.map((f) => `${f.name}-${f.size}-${f.lastModified}`));
            const unique = imageFiles.filter((f) => !existing.has(`${f.name}-${f.size}-${f.lastModified}`));
            return [...prev, ...unique];
        });
    };

    const handleFileChange = (e) => {
        addFiles(e.target.files);
        e.target.value = '';
    };

    const handleFileRemove = (i) => setFiles((prev) => prev.filter((_, idx) => idx !== i));
    const handleClearFiles = () => setFiles([]);

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        addFiles(e.dataTransfer.files);
    };

    const uploadBatch = async (batch) => {
        const formData = new FormData();
        batch.forEach((f) => formData.append('file', f));
        formData.append('photoLabels', labels.batch(batch));
        const res = await fetch(`/api/data/add-photos/${id}`, {
            method: 'POST',
            headers: { ...adminAuthHeaders() },
            body: formData,
        });
        if (!res.ok) {
            const { error } = await res.json();
            throw new Error(error || 'Upload failed');
        }
        return res.json();
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (files.length === 0) return toast.warn('Select at least one image');

        try {
            setUploadLoading(true);
            setUploadProgress({ current: 0, total: files.length });
            toast.loading(`Uploading 0 / ${files.length} images...`);

            let uploadedCount = 0;
            for (let i = 0; i < files.length; i += UPLOAD_BATCH_SIZE) {
                const batch = files.slice(i, i + UPLOAD_BATCH_SIZE);
                const result = await uploadBatch(batch);
                uploadedCount += result.count || batch.length;
                setUploadProgress({ current: Math.min(i + batch.length, files.length), total: files.length });
                toast.dismiss();
                toast.loading(`Uploading ${Math.min(i + batch.length, files.length)} / ${files.length} images...`);
            }

            toast.dismiss();
            toast.success(`${uploadedCount} photo(s) uploaded successfully`);
            setFiles([]);
            fetchProject();
        } catch (err) {
            toast.dismiss();
            toast.error(err.message);
        } finally {
            setUploadLoading(false);
            setUploadProgress({ current: 0, total: 0 });
        }
    };

    const handleDeleteImage = async (imageUrl) => {
        if (!window.confirm('Delete this image?')) return;
        try {
            const res = await fetch(`/api/data/delete-image/${id}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify({ imageUrl }),
            });
            if (res.ok) {
                const { cleanupWarning } = await res.json();
                if (cleanupWarning) toast.warn(cleanupWarning);
                else toast.success('Image deleted');
                setProject(p => ({ ...p, images: p.images.filter(img => img !== imageUrl),
                    photoServices: p.photoServices?.filter(item => item.url !== imageUrl) }));
            } else {
                const { error } = await res.json();
                toast.error(error || 'Delete failed');
            }
        } catch (e) {
            toast.error(e.message);
        }
    };

    const saveImageOrder = async (images) => {
        try {
            setOrderSaving(true);
            const res = await fetch(`/api/data/reorder-images/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify({ images }),
            });
            if (res.ok) {
                toast.success('Image order saved');
            } else {
                const { error } = await res.json();
                toast.error(error || 'Failed to save order');
                fetchProject();
            }
        } catch (e) {
            toast.error(e.message);
            fetchProject();
        } finally {
            setOrderSaving(false);
        }
    };

    const handleImageDragStart = (index) => {
        setDraggingIndex(index);
    };

    const handleImageDragOver = (e, index) => {
        e.preventDefault();
        if (draggingIndex !== null && draggingIndex !== index) {
            setDragOverIndex(index);
        }
    };

    const handleImageDrop = (e, dropIndex) => {
        e.preventDefault();
        moveImage(draggingIndex, dropIndex);
    };

    const moveImage = (fromIndex, dropIndex) => {
        if (fromIndex === null || fromIndex === dropIndex || !project?.images) {
            setDraggingIndex(null);
            setDragOverIndex(null);
            return;
        }

        const reordered = [...project.images];
        const [moved] = reordered.splice(fromIndex, 1);
        reordered.splice(dropIndex, 0, moved);

        setProject((p) => ({ ...p, images: reordered }));
        setDraggingIndex(null);
        setDragOverIndex(null);
        saveImageOrder(reordered);
    };

    const handleImageDragEnd = () => {
        setDraggingIndex(null);
        setDragOverIndex(null);
    };

    const handleUpdateVideo = async (e) => {
        e.preventDefault();
        if (!videoURL) return toast.warn('Enter a video URL');
        try {
            setVideoLoading(true);
            const res = await fetch(`/api/data/update-video/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify({ videoURL, videoType }),
            });
            if (res.ok) { toast.success('Video URL updated'); }
            else { const { error } = await res.json(); toast.error(error || 'Update failed'); }
        } catch (e) { toast.error(e.message); }
        finally { setVideoLoading(false); }
    };

    const handleDetailsChange = (e) => {
        const { name, value } = e.target;
        setProjectDetails((prev) => ({ ...prev, [name]: value }));
    };

    const handleUpdateProjectDetails = async (e) => {
        e.preventDefault();
        if (!projectDetails.name.trim()) return toast.warn('Project name is required');
        if (!projectDetails.location.trim()) return toast.warn('Location is required');
        if (!projectDetails.dimensions.trim()) return toast.warn('Dimensions are required');
        if (!projectDetails.duration || Number(projectDetails.duration) <= 0) {
            return toast.warn('Duration must be a valid number');
        }

        try {
            setDetailsLoading(true);
            const res = await fetch(`/api/data/update-project/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify({
                    name: projectDetails.name.trim(),
                    location: projectDetails.location.trim(),
                    dimensions: projectDetails.dimensions.trim(),
                    duration: Number(projectDetails.duration),
                }),
            });
            if (res.ok) {
                const { project: updated } = await res.json();
                toast.success('Project details updated');
                setProject((p) => ({ ...p, ...updated }));
            } else {
                const { error } = await res.json();
                toast.error(error || 'Update failed');
            }
        } catch (err) {
            toast.error(err.message);
        } finally {
            setDetailsLoading(false);
        }
    };

    const handleUpdateStatus = async () => {
        try {
            setStatusLoading(true);
            const res = await fetch(`/api/data/update-status/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', ...adminAuthHeaders() },
                body: JSON.stringify({ status }),
            });
            if (res.ok) { toast.success('Status updated'); }
            else { const { error } = await res.json(); toast.error(error || 'Update failed'); }
        } catch (e) { toast.error(e.message); }
        finally { setStatusLoading(false); }
    };

    if (loading) return (
        <div className="item dflex-jac" style={{ height: '70vh' }}>
            <Loader type="box-rectangular" bgColor="black" color="red" size={100} />
        </div>
    );
    if (error) return <div className="container mt-5"><h5 style={{ color: 'red' }}>{error}</h5></div>;

    return (
        <div className="root-layout" style={{ position: 'relative' }}>

            {/* Back button — top right */}
            <div className="no-print d-flex gap-2 flex-wrap" style={{ position: 'absolute', top: 16, right: 16, zIndex: 10 }}>
                <Link to="/admin/projects" className="btn btn-warning" style={{ fontWeight: 700 }}>
                    ← Manage Projects
                </Link>
                <Link to={`/projects/${id}`} className="btn btn-outline-secondary">
                    View on site
                </Link>
            </div>

            {/* Title */}
            <div className="dflex-jac" style={{ color: 'black' }}>
                <div className="gradient" style={{ margin: '20px 0', padding: '5px', borderBottom: '4.5px solid rgb(252,81,81)' }}>
                    Manage — {projectDetails.name || project?.name}
                </div>
            </div>

            {/* Project details */}
            <div style={{ margin: '0 5% 28px', background: '#f8f5f0', borderRadius: 8, padding: 24 }}>
                <h3 style={{ color: 'orange', marginBottom: 16 }}>Project Details</h3>
                <form onSubmit={handleUpdateProjectDetails}>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: 14,
                        marginBottom: 16,
                    }}>
                        <div>
                            <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>Project Name *</label>
                            <input
                                className="form-control mt-1"
                                name="name"
                                value={projectDetails.name}
                                onChange={handleDetailsChange}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>Location *</label>
                            <input
                                className="form-control mt-1"
                                name="location"
                                value={projectDetails.location}
                                onChange={handleDetailsChange}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>Dimensions *</label>
                            <input
                                className="form-control mt-1"
                                name="dimensions"
                                value={projectDetails.dimensions}
                                onChange={handleDetailsChange}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>Duration (months) *</label>
                            <input
                                className="form-control mt-1"
                                type="number"
                                min="1"
                                name="duration"
                                value={projectDetails.duration}
                                onChange={handleDetailsChange}
                                required
                            />
                        </div>
                    </div>
                    <button className="btn btn-warning" type="submit" disabled={detailsLoading} style={{ fontWeight: 700 }}>
                        {detailsLoading ? 'Updating...' : 'Update Project Details'}
                    </button>
                </form>
            </div>

            {/* Main Picture */}
            <div style={{ margin: '0 5% 28px', display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'flex-start' }}>
                <div>
                    <h3 style={{ color: 'orange', marginBottom: 10 }}>Main Image</h3>
                    {project?.mainPicture && <SavedCategory project={project} url={project.mainPicture} setProject={setProject} label="main image"/>}
                    {project?.mainPicture && (
                        <img src={project.mainPicture} alt="main"
                            style={{ width: 220, height: 160, objectFit: 'cover', borderRadius: 8, display: 'block', marginBottom: 12 }} />
                    )}
                </div>
                <div style={{ flex: 1, minWidth: 260 }}>
                    <h3 style={{ color: 'orange', marginBottom: 10 }}>Replace Main Image</h3>
                    <p style={{ color: '#666', fontSize: '0.85rem', marginBottom: 10 }}>
                        Uploading a new image will replace the current main image permanently.
                    </p>
                    <form onSubmit={handleUpdateMainPicture} style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 400 }}>
                        <input className="form-control" type="file" accept="image/*"
                            onChange={e => setNewMainPic(e.target.files[0])} />
                        {labels.picker(newMainPic, mainPicLoading)}
                        {newMainPic && (
                            <img src={URL.createObjectURL(newMainPic)} alt="preview"
                                style={{ width: 180, height: 120, objectFit: 'cover', borderRadius: 6, border: '2px dashed orange' }} />
                        )}
                        <button className="btn btn-warning" type="submit" disabled={mainPicLoading || !newMainPic}
                            style={{ alignSelf: 'flex-start', fontWeight: 700 }}>
                            {mainPicLoading ? 'Uploading...' : '🔄 Replace Main Image'}
                        </button>
                    </form>
                </div>
            </div>

            {project && <ProjectTourEditor key={project._id} project={project}/>}
            {/* Status + Video in one row */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, margin: '24px 5%' }}>

                {/* Status */}
                <div style={{ flex: 1, minWidth: 220 }}>
                    <h3 style={{ color: 'orange', marginBottom: 10 }}>Project Status</h3>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <select className="form-control" style={{ maxWidth: 200 }} value={status} onChange={e => setStatus(e.target.value)}>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                        <button className="btn btn-primary" disabled={statusLoading} onClick={handleUpdateStatus}>
                            {statusLoading ? 'Saving...' : 'Update'}
                        </button>
                    </div>
                </div>

                {project && <SavedComparison key={project._id} project={project}
                    onSaved={comparison => setProject(p=>({...p,comparison}))}/>}
                {project && <StageEditor key={project._id} project={project}
                    onSaved={stagePhotos => setProject(p => ({...p,stagePhotos}))}/>}
                {/* Video URL */}
                <div style={{ flex: 2, minWidth: 280 }}>
                    <h3 style={{ color: 'orange', marginBottom: 10 }}>Video / Post</h3>
                    {/* Type selector */}
                    <div style={{ display: 'flex', gap: 20, marginBottom: 10 }}>
                        {['youtube', 'instagram'].map(type => (
                            <label key={type} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontWeight: videoType === type ? 700 : 400 }}>
                                <input type="radio" name="videoType" value={type} checked={videoType === type} onChange={e => setVideoType(e.target.value)} />
                                {type === 'youtube' ? '▶️ YouTube' : '📸 Instagram'}
                            </label>
                        ))}
                    </div>
                    <form onSubmit={handleUpdateVideo} style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        <input className="form-control" style={{ flex: 1, minWidth: 200 }}
                            type="url" value={videoURL} onChange={e => setVideoURL(e.target.value)}
                            placeholder={videoType === 'youtube' ? 'https://www.youtube.com/embed/VIDEO_ID' : 'https://www.instagram.com/p/POST_ID/'} />
                        <button className="btn btn-primary" type="submit" disabled={videoLoading}>
                            {videoLoading ? 'Saving...' : 'Update'}
                        </button>
                    </form>
                    <small style={{ color: '#888', marginTop: 4, display: 'block' }}>
                        {videoType === 'youtube' ? 'Use embed URL: youtube.com/embed/VIDEO_ID' : 'Paste post link: instagram.com/p/POST_ID/'}
                    </small>
                </div>
            </div>

            {/* Instagram URL */}
            <div style={{ margin: '0 5% 28px' }}>
                <h3 style={{ color: 'orange', marginBottom: 10 }}>Instagram URL
                    <span style={{ fontSize: '0.8rem', color: '#888', fontWeight: 400, marginLeft: 10 }}>
                        (shows "View on Instagram" button on project page)
                    </span>
                </h3>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                    <input
                        className="form-control"
                        style={{ flex: 1, minWidth: 260, maxWidth: 480 }}
                        type="url"
                        value={instagramURL}
                        onChange={e => setInstagramURL(e.target.value)}
                        placeholder="https://www.instagram.com/p/POST_ID/ or /reel/REEL_ID/"
                    />
                    <button className="btn btn-danger" disabled={instaLoading} onClick={handleUpdateInstagram}
                        style={{ fontWeight: 700, background: 'linear-gradient(45deg,#f09433,#dc2743,#bc1888)', border: 'none' }}>
                        {instaLoading ? 'Saving...' : '📸 Update Instagram URL'}
                    </button>
                </div>
                {instagramURL && (
                    <a href={instagramURL} target="_blank" rel="noreferrer"
                        style={{ display: 'inline-block', marginTop: 8, fontSize: '0.82rem', color: '#dc2743', fontWeight: 600 }}>
                        Preview link →
                    </a>
                )}
            </div>

            {/* Facebook URL */}
            <div style={{ margin: '0 5% 28px' }}>
                <h3 style={{ color: 'orange', marginBottom: 10 }}>Facebook URL
                    <span style={{ fontSize: '0.8rem', color: '#888', fontWeight: 400, marginLeft: 10 }}>
                        (shows "View on Facebook" button on project page)
                    </span>
                </h3>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                    <input
                        className="form-control"
                        style={{ flex: 1, minWidth: 260, maxWidth: 480 }}
                        type="url"
                        value={facebookURL}
                        onChange={e => setFacebookURL(e.target.value)}
                        placeholder="https://www.facebook.com/..."
                    />
                    <button disabled={fbLoading} onClick={handleUpdateFacebook}
                        style={{ fontWeight: 700, background: '#1877f2', color: '#fff', border: 'none', borderRadius: 4, padding: '10px 20px', cursor: 'pointer' }}>
                        {fbLoading ? 'Saving...' : '📘 Update Facebook URL'}
                    </button>
                </div>
                {facebookURL && (
                    <a href={facebookURL} target="_blank" rel="noreferrer"
                        style={{ display: 'inline-block', marginTop: 8, fontSize: '0.82rem', color: '#1877f2', fontWeight: 600 }}>
                        Preview link →
                    </a>
                )}
            </div>

            {/* Description editor */}
            <div style={{ margin: '0 5% 40px' }}>
                <h3 style={{ color: 'orange', marginBottom: 12 }}>Project Description</h3>
                <div className="quill-box" style={{ background: '#fff', borderRadius: 6 }}>
                    <ReactQuill
                        theme="snow"
                        value={description}
                        onChange={setDescription}
                        modules={quillModules}
                        formats={quillFormats}
                        placeholder="Describe the project..."
                        style={{ minHeight: 200 }}
                    />
                </div>
                <button
                    className="btn btn-primary mt-3"
                    onClick={handleUpdateDescription}
                    disabled={descLoading}
                    style={{ fontWeight: 700 }}
                >
                    {descLoading ? 'Saving...' : '💾 Save Description'}
                </button>
            </div>

            {/* Current images with drag reorder + delete */}
            <div style={{ margin: '0 5% 30px' }}>
                <h3 style={{ color: 'orange', marginBottom: 8 }}>
                    Project Images ({project?.images?.length || 0})
                </h3>
                {project?.images?.length > 0 && (
                    <p style={{ color: '#666', fontSize: '0.88rem', marginBottom: 16 }}>
                        Drag and drop images to set the order — position 1 appears first on the project page.
                        {orderSaving && <span style={{ color: '#c8a96e', fontWeight: 700, marginLeft: 8 }}>Saving order...</span>}
                    </p>
                )}
                {project?.images?.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                        {project.images.map((img, i) => (
                            <div
                                key={img}
                                draggable
                                onDragStart={() => handleImageDragStart(i)}
                                onDragOver={(e) => handleImageDragOver(e, i)}
                                onDrop={(e) => handleImageDrop(e, i)}
                                onDragEnd={handleImageDragEnd}
                                style={{
                                    position: 'relative',
                                    cursor: 'grab',
                                    opacity: draggingIndex === i ? 0.55 : 1,
                                    transform: dragOverIndex === i ? 'scale(1.04)' : 'scale(1)',
                                    outline: dragOverIndex === i ? '2px solid #c8a96e' : '2px solid transparent',
                                    borderRadius: 8,
                                    transition: 'transform 0.15s ease, outline-color 0.15s ease',
                                }}
                            >
                                <span style={{
                                    position: 'absolute',
                                    top: 6,
                                    left: 6,
                                    zIndex: 2,
                                    background: '#c8a96e',
                                    color: '#fff',
                                    fontWeight: 800,
                                    fontSize: '0.72rem',
                                    width: 24,
                                    height: 24,
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
                                }}>
                                    {i + 1}
                                </span>
                                <img
                                    src={img}
                                    alt={`img-${i + 1}`}
                                    draggable={false}
                                    style={{
                                        width: 160,
                                        height: 120,
                                        objectFit: 'cover',
                                        borderRadius: 6,
                                        display: 'block',
                                        pointerEvents: 'none',
                                    }}
                                />
                                <SavedCategory project={project} url={img} setProject={setProject} label={'photo '+(i+1)}/>
                                <button
                                    type="button"
                                    onClick={() => handleDeleteImage(img)}
                                    title="Delete image"
                                    style={{
                                        position: 'absolute', top: 4, right: 4,
                                        background: '#dc2626', color: '#fff', border: 'none',
                                        borderRadius: 4, padding: '2px 7px', cursor: 'pointer',
                                        fontSize: '0.75rem', fontWeight: 700, zIndex: 2,
                                    }}
                                >
                                    <DeleteIcon fontSize="small" /> Del
                                </button>
                                <div className="photo-order">
                                    <button type="button" disabled={orderSaving || i === 0}
                                        aria-label={`Move photo ${i + 1} earlier`}
                                        onClick={() => moveImage(i, i - 1)}>←</button>
                                    <button type="button" disabled={orderSaving || i === project.images.length - 1}
                                        aria-label={`Move photo ${i + 1} later`}
                                        onClick={() => moveImage(i, i + 1)}>→</button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p style={{ color: '#888' }}>No images uploaded yet.</p>
                )}
            </div>

            {/* Full image grid (same as project page) */}
            {project?.images?.length > 0 && (
                <div className="dflex-jac mt-3">
                    <WovenImageList images={project.images} />
                </div>
            )}

            {/* Bulk upload new photos */}
            <div style={{ margin: '30px 5%' }}>
                <h3 style={{ color: 'orange', marginBottom: 8 }}>Bulk Upload Photos</h3>
                <p style={{ color: '#666', fontSize: '0.88rem', marginBottom: 16, maxWidth: 640 }}>
                    Select or drag multiple images at once. You can upload many photos in one go — they will be added to this project gallery.
                </p>

                <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleDrop}
                    style={{
                        maxWidth: 760,
                        padding: '28px 24px',
                        borderRadius: 10,
                        border: `2px dashed ${isDragOver ? '#c8a96e' : '#ccc'}`,
                        background: isDragOver ? '#faf6ee' : '#fafafa',
                        textAlign: 'center',
                        transition: 'border-color 0.2s ease, background 0.2s ease',
                    }}
                >
                    <p style={{ margin: '0 0 12px', color: '#555', fontWeight: 600 }}>
                        Drag & drop images here
                    </p>
                    <p style={{ margin: '0 0 16px', color: '#888', fontSize: '0.85rem' }}>or</p>
                    <label
                        htmlFor="bulk-photo-upload"
                        className="btn btn-outline-warning"
                        style={{ fontWeight: 700, cursor: uploadLoading ? 'not-allowed' : 'pointer' }}
                    >
                        Choose Images
                    </label>
                    <input
                        id="bulk-photo-upload"
                        className="form-control"
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileChange}
                        disabled={uploadLoading}
                        style={{ display: 'none' }}
                    />
                </div>

                {files.length > 0 && (
                    <div style={{ marginTop: 20, maxWidth: 900 }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 14 }}>
                            <strong>{files.length} image(s) selected</strong>
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                onClick={handleClearFiles}
                                disabled={uploadLoading}
                            >
                                Clear all
                            </button>
                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                            gap: 12,
                            marginBottom: 16,
                        }}>
                            {files.map((file, i) => (
                                <div key={`${file.name}-${file.lastModified}-${i}`} style={{ position: 'relative' }}>
                                    <img
                                        src={URL.createObjectURL(file)}
                                        alt={file.name}
                                        style={{
                                            width: '100%',
                                            height: 92,
                                            objectFit: 'cover',
                                            borderRadius: 6,
                                            display: 'block',
                                            border: '1px solid #ddd',
                                        }}
                                    />
                                    {labels.picker(file, uploadLoading)}
                                    <button
                                        type="button"
                                        onClick={() => handleFileRemove(i)}
                                        disabled={uploadLoading}
                                        title="Remove"
                                        style={{
                                            position: 'absolute',
                                            top: 4,
                                            right: 4,
                                            background: '#dc2626',
                                            color: '#fff',
                                            border: 'none',
                                            borderRadius: 4,
                                            padding: '2px 6px',
                                            cursor: 'pointer',
                                            fontSize: '0.72rem',
                                            fontWeight: 700,
                                        }}
                                    >
                                        ×
                                    </button>
                                    <p style={{
                                        margin: '6px 0 0',
                                        fontSize: '0.72rem',
                                        color: '#666',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                    }}>
                                        {file.name}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {uploadLoading && uploadProgress.total > 0 && (
                    <p style={{ marginTop: 12, color: '#555', fontWeight: 600 }}>
                        Uploading {uploadProgress.current} / {uploadProgress.total}...
                    </p>
                )}

                <button
                    className="btn btn-success mt-3"
                    disabled={uploadLoading || files.length === 0}
                    onClick={handleUpload}
                    style={{ fontWeight: 700 }}
                >
                    {uploadLoading
                        ? `Uploading ${uploadProgress.current}/${uploadProgress.total || files.length}...`
                        : `Upload ${files.length || ''} Photo${files.length === 1 ? '' : 's'}`}
                </button>
            </div>
        </div>
    );
}

export default FileUpload;
