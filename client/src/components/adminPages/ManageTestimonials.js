import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { adminAuthHeaders, appendAdminToken, getAdminToken } from '../../utils/adminAuth';

const GOLD = '#c8a96e';
const EMPTY_FORM = {
    name: '',
    role: '',
    quote: '',
    mediaType: 'image',
    youtubeURL: '',
};

const ManageTestimonials = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [removeImage, setRemoveImage] = useState(false);
    const formTopRef = useRef(null);
    const imageInputRef = useRef(null);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/testimonials/');
            if (res.ok) {
                const { testimonials } = await res.json();
                setReviews(testimonials);
            }
        } catch (e) {
            toast.error(e.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchReviews(); }, []);

    const resetForm = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setImageFile(null);
        setPreview(null);
        setRemoveImage(false);
        if (imageInputRef.current) imageInputRef.current.value = '';
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setImageFile(file || null);
        setPreview(file ? URL.createObjectURL(file) : null);
        if (file) setRemoveImage(false);
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        setPreview(null);
        setRemoveImage(true);
        if (imageInputRef.current) imageInputRef.current.value = '';
    };

    const startEdit = (review) => {
        setEditingId(review._id);
        setForm({
            name: review.name || '',
            role: review.role || '',
            quote: review.quote || '',
            mediaType: review.mediaType || 'image',
            youtubeURL: review.youtubeURL || '',
        });
        setImageFile(null);
        setPreview(review.imageUrl || null);
        setRemoveImage(false);
        if (imageInputRef.current) imageInputRef.current.value = '';
        formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.name.trim() || !form.quote.trim()) {
            return toast.warn('Name and review text are required');
        }
        if (form.mediaType === 'youtube' && !form.youtubeURL.trim()) {
            return toast.warn('Please enter a YouTube URL');
        }
        if (!getAdminToken()) {
            return toast.error('Please sign in again');
        }

        const formData = new FormData();
        formData.append('name', form.name.trim());
        formData.append('role', form.role.trim());
        formData.append('quote', form.quote.trim());
        formData.append('mediaType', form.mediaType);
        if (form.mediaType === 'youtube') {
            formData.append('youtubeURL', form.youtubeURL.trim());
        }
        if (form.mediaType === 'image' && imageFile) {
            formData.append('image', imageFile);
        }
        const isEdit = Boolean(editingId);
        if (isEdit && removeImage && !imageFile) {
            formData.append('removeImage', 'true');
        }
        appendAdminToken(formData);

        const url = isEdit ? `/api/testimonials/${editingId}` : '/api/testimonials/';

        try {
            setSubmitting(true);
            toast.loading(isEdit ? 'Updating review...' : 'Saving review...');
            const res = await fetch(url, {
                method: isEdit ? 'PATCH' : 'POST',
                headers: adminAuthHeaders(),
                body: formData,
            });
            toast.dismiss();
            if (res.ok) {
                const { cleanupWarning } = await res.json();
                if (cleanupWarning) toast.warn(cleanupWarning);
                else toast.success(isEdit ? 'Review updated!' : 'Review added!');
                resetForm();
                fetchReviews();
            } else {
                const { error } = await res.json();
                toast.error(error || (isEdit ? 'Failed to update review' : 'Failed to add review'));
            }
        } catch (err) {
            toast.dismiss();
            toast.error(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this review?')) return;
        try {
            const res = await fetch(`/api/testimonials/${id}`, {
                method: 'DELETE',
                headers: adminAuthHeaders(),
            });
            if (res.ok) {
                const { cleanupWarning } = await res.json();
                if (cleanupWarning) toast.warn(cleanupWarning);
                else toast.success('Review deleted');
                setReviews(r => r.filter(x => x._id !== id));
                if (editingId === id) resetForm();
            } else {
                const { error } = await res.json();
                toast.error(error || 'Delete failed');
            }
        } catch (err) {
            toast.error(err.message);
        }
    };

    const getYoutubeEmbed = (url) => {
        if (!url) return '';
        if (url.includes('/embed/')) return url;
        const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]+)/);
        return match ? `https://www.youtube.com/embed/${match[1]}` : url;
    };

    return (
        <div className="container mt-4 mb-5" ref={formTopRef}>
            <h2 style={{ borderBottom: `3px solid ${GOLD}`, paddingBottom: 8, marginBottom: 28 }}>
                Manage Customer Reviews
            </h2>

            <div style={{ background: '#f8f5f0', borderRadius: 8, padding: 24, marginBottom: 36, maxWidth: 560 }}>
                <h5 style={{ marginBottom: 16 }}>{editingId ? 'Edit Review' : 'Add Review'}</h5>
                <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div>
                        <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>Customer Name *</label>
                        <input className="form-control mt-1" name="name" value={form.name} onChange={handleChange} required />
                    </div>
                    <div>
                        <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>City (optional)</label>
                        <input className="form-control mt-1" name="role" value={form.role} onChange={handleChange} placeholder="e.g. Vijayapura" />
                    </div>
                    <div>
                        <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>Review Text *</label>
                        <textarea className="form-control mt-1" name="quote" value={form.quote} onChange={handleChange} rows={4} required />
                    </div>
                    <div>
                        <label style={{ fontWeight: 600, fontSize: '0.85rem', display: 'block', marginBottom: 8 }}>Media Type *</label>
                        <div style={{ display: 'flex', gap: 20 }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                                <input type="radio" name="mediaType" value="image" checked={form.mediaType === 'image'} onChange={handleChange} />
                                Image
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                                <input type="radio" name="mediaType" value="youtube" checked={form.mediaType === 'youtube'} onChange={handleChange} />
                                YouTube Video
                            </label>
                        </div>
                    </div>
                    {form.mediaType === 'image' ? (
                        <div>
                            <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                                {editingId ? 'Replace Image (optional)' : 'Upload Image (optional)'}
                            </label>
                            <input ref={imageInputRef} className="form-control mt-1" type="file" accept="image/*" onChange={handleImageChange} />
                            {preview && (
                                <div style={{ marginTop: 10 }}>
                                    <img src={preview} alt="preview" style={{ maxHeight: 120, borderRadius: 6, border: '1px solid #ddd', display: 'block' }} />
                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        style={{
                                            marginTop: 8,
                                            background: '#dc2626',
                                            color: '#fff',
                                            border: 'none',
                                            borderRadius: 4,
                                            padding: '6px 12px',
                                            cursor: 'pointer',
                                            fontSize: '0.8rem',
                                            fontWeight: 700,
                                        }}
                                    >
                                        Remove Image
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div>
                            <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>YouTube URL *</label>
                            <input
                                className="form-control mt-1"
                                name="youtubeURL"
                                value={form.youtubeURL}
                                onChange={handleChange}
                                placeholder="https://www.youtube.com/watch?v=..."
                            />
                        </div>
                    )}
                    <div style={{ display: 'flex', gap: 10 }}>
                        <button className="btn btn-warning" type="submit" disabled={submitting} style={{ fontWeight: 700 }}>
                            {submitting ? 'Saving...' : editingId ? 'Save Changes' : '+ Add Review'}
                        </button>
                        {editingId && (
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={resetForm}
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <h5 style={{ marginBottom: 16 }}>Current Reviews ({reviews.length})</h5>
            {loading && <p>Loading...</p>}
            {!loading && reviews.length === 0 && <p style={{ color: '#888' }}>No reviews added yet.</p>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {reviews.map(review => (
                    <div key={review._id} style={{
                        background: editingId === review._id ? '#fffbeb' : '#fff',
                        border: editingId === review._id ? `1px solid ${GOLD}` : '1px solid #e0d9d0',
                        borderRadius: 10,
                        padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                        display: 'grid', gridTemplateColumns: '1fr 220px', gap: 20, alignItems: 'start',
                    }}>
                        <div>
                            <p style={{ fontStyle: 'italic', color: '#333', lineHeight: 1.65, marginBottom: 12 }}>
                                “{review.quote}”
                            </p>
                            <p style={{ margin: 0, fontWeight: 700, color: GOLD }}>{review.name}</p>
                            {review.role && <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#888' }}>{review.role}</p>}
                            <p style={{ margin: '8px 0 0', fontSize: '0.78rem', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                {review.mediaType === 'youtube' ? 'YouTube Video' : 'Image'}
                            </p>
                        </div>
                        <div>
                            {review.mediaType === 'image' && review.imageUrl && (
                                <img src={review.imageUrl} alt={review.name} style={{ width: '100%', borderRadius: 8, objectFit: 'cover', maxHeight: 140 }} />
                            )}
                            {review.mediaType === 'youtube' && review.youtubeURL && (
                                <iframe
                                    src={getYoutubeEmbed(review.youtubeURL)}
                                    title={review.name}
                                    style={{ width: '100%', aspectRatio: '16/9', border: 'none', borderRadius: 8 }}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            )}
                        </div>
                        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
                            <button
                                onClick={() => startEdit(review)}
                                style={{
                                    background: GOLD, color: '#1a1a1a', border: 'none',
                                    borderRadius: 4, padding: '6px 12px', cursor: 'pointer',
                                    fontSize: '0.78rem', fontWeight: 700,
                                    display: 'flex', alignItems: 'center', gap: 4,
                                }}
                            >
                                <EditIcon fontSize="small" /> Edit
                            </button>
                            <button
                                onClick={() => handleDelete(review._id)}
                                style={{
                                    background: '#dc2626', color: '#fff', border: 'none',
                                    borderRadius: 4, padding: '6px 12px', cursor: 'pointer',
                                    fontSize: '0.78rem', fontWeight: 700,
                                    display: 'flex', alignItems: 'center', gap: 4,
                                }}
                            >
                                <DeleteIcon fontSize="small" /> Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ManageTestimonials;
