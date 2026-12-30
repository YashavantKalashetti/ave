import { ComparisonEditor, complete } from './ComparisonEditor';
import { adminAuthHeaders } from '../../utils/adminAuth';
import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'quill/dist/quill.snow.css';
import MyQuillComponent from './React-Quill';
import { usePhotoLabels } from './PhotoService';
import { TourField, embedLink } from '../Tours';

const stripHtml = (html = '') => html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();

function AddNewProject() {
  const labels = usePhotoLabels();
  const quillRef = useRef(null);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    location: '',
    dimensions: '',
    duration: '',
    videoURL: '',
    tourURL: '',
    videoType: 'youtube',
    instagramURL: '',
    facebookURL: '',
    status: 'in_progress',
  });

  const [mainPicture, setMainPicture] = useState(null);
  const [mainPreview, setMainPreview] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [comparison,setComparison] = useState(null);
  const photos = [mainPicture,...galleryImages].filter(Boolean);
  const [isDragOver, setIsDragOver] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleMainPictureChange = (e) => {
    const file = e.target.files[0];
    setMainPicture(file || null);
    setMainPreview(file ? URL.createObjectURL(file) : null);
    e.target.value = '';
  };

  const addGalleryImages = (incoming) => {
    const imageFiles = Array.from(incoming).filter((file) => file.type.startsWith('image/'));
    if (imageFiles.length === 0) return toast.warn('Please select image files only');

    setGalleryImages((prev) => {
      const existing = new Set(prev.map((f) => `${f.name}-${f.size}-${f.lastModified}`));
      const unique = imageFiles.filter((f) => !existing.has(`${f.name}-${f.size}-${f.lastModified}`));
      return [...prev, ...unique];
    });
  };

  const handleGalleryChange = (e) => {
    addGalleryImages(e.target.files);
    e.target.value = '';
  };

  const handleGalleryRemove = (index) => {
    setGalleryImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClearGallery = () => setGalleryImages([]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    addGalleryImages(e.dataTransfer.files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!mainPicture) {
      return toast.warn('Please select a main picture');
    }

    if (!formData.name.trim()) return toast.warn('Project name is required');
    if (formData.tourURL && !embedLink(formData.tourURL)) return toast.warn('Enter a public Kuula link');
    if (!formData.location.trim()) return toast.warn('Location is required');
    if (!formData.dimensions.trim()) return toast.warn('Dimensions are required');
    if (!formData.duration || Number.isNaN(Number(formData.duration)) || Number(formData.duration) <= 0) {
      return toast.warn('Duration must be a valid number (e.g. 6 or 12)');
    }

    const description = quillRef.current?.getValue?.() || '';
    if (!stripHtml(description)) {
      return toast.warn('Please add a project description');
    }

    try {
      setLoading(true);
      setError('');

      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        formDataToSend.append(key, value);
      });
      if (comparison) {
        if (!complete(comparison,photos)) return toast.warn('Complete the comparison or uncheck it.');
        formDataToSend.append('comparison',JSON.stringify({...comparison,left:photos.indexOf(comparison.left),right:photos.indexOf(comparison.right)}));
      }
      formDataToSend.append('description', description);
      formDataToSend.append('mainPicture', mainPicture);
      formDataToSend.append('mainService', labels.read(mainPicture));
      formDataToSend.append('photoLabels', labels.batch(galleryImages));
      galleryImages.forEach((file) => formDataToSend.append('extraImage', file));

      const response = await fetch('/api/data/newProject', {
        method: 'POST',
        headers: { ...adminAuthHeaders() },
        body: formDataToSend,
      });

      if (response.ok) {
        const { msg, projectId } = await response.json();
        toast.success(msg || 'Project created successfully');
        if (projectId) {
          navigate(`/admin/projects?addImages=${projectId}`);
          return;
        }
        setFormData({
          name: '',
          location: '',
          dimensions: '',
          duration: '',
          videoURL: '',
          tourURL: '',
          videoType: 'youtube',
          instagramURL: '',
          facebookURL: '',
          status: 'in_progress',
        });
        setComparison(null);
        setMainPicture(null);
        setMainPreview(null);
        setGalleryImages([]);
        quillRef.current?.clear?.();
      } else {
        const { error: apiError } = await response.json();
        setError(apiError || 'Failed to create project');
        toast.error(apiError || 'Failed to create project');
      }
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="container mt-3">Add New Project</h1>

      <form onSubmit={handleSubmit} className="container mt-5 mb-5">
        <div className="m-2">
          <label htmlFor="name">Name:</label>
          <input className="form-control" type="text" id="name" name="name" value={formData.name} onChange={handleChange} required />
        </div>
        <div className="m-2">
          <label htmlFor="location">Location:</label>
          <input className="form-control" type="text" id="location" name="location" value={formData.location} onChange={handleChange} required />
        </div>
        <div className="m-2">
          <label htmlFor="dimensions">Dimensions:</label>
          <input className="form-control" type="text" id="dimensions" name="dimensions" value={formData.dimensions} onChange={handleChange} required />
        </div>
        <div className="m-2">
          <label htmlFor="duration">Duration (in months):</label>
          <input
            className="form-control"
            type="number"
            min="1"
            step="1"
            id="duration"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            placeholder="e.g. 6"
            required
          />
        </div>
        <div className="m-2">
          <label htmlFor="description">Description:</label><br />
          <div className="quill-box">
            <MyQuillComponent ref={quillRef} />
          </div>
        </div>

        <div className="m-2">
          <label htmlFor="mainPicture">Main Picture *</label>
          <p>Choose Construction or Interiors for each photo. The main picture is used on project cards.</p>
          <input
            className="form-control"
            type="file"
            id="mainPicture"
            name="mainPicture"
            accept="image/*"
            onChange={handleMainPictureChange}
          />
          {labels.picker(mainPicture, loading)}
          {mainPreview && (
            <img
              src={mainPreview}
              alt="Main preview"
              style={{ width: 220, height: 160, objectFit: 'cover', borderRadius: 8, marginTop: 12, display: 'block' }}
            />
          )}
        </div>

        <div className="m-2">
          <label>Gallery Images</label>
          <p style={{ color: '#666', fontSize: '0.88rem', marginBottom: 12 }}>
            Add multiple project photos now — select or drag many images at once.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            style={{
              maxWidth: 760,
              padding: '24px 20px',
              borderRadius: 10,
              border: `2px dashed ${isDragOver ? '#c8a96e' : '#ccc'}`,
              background: isDragOver ? '#faf6ee' : '#fafafa',
              textAlign: 'center',
            }}
          >
            <p style={{ margin: '0 0 12px', color: '#555', fontWeight: 600 }}>Drag & drop gallery images here</p>
            <p style={{ margin: '0 0 16px', color: '#888', fontSize: '0.85rem' }}>or</p>
            <label htmlFor="gallery-upload" className="btn btn-outline-warning" style={{ fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer' }}>
              Choose Images
            </label>
            <input
              id="gallery-upload"
              type="file"
              accept="image/*"
              multiple
              onChange={handleGalleryChange}
              disabled={loading}
              style={{ display: 'none' }}
            />
          </div>

          {galleryImages.length > 0 && (
            <div style={{ marginTop: 20, maxWidth: 900 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 14 }}>
                <strong>{galleryImages.length} gallery image(s) selected</strong>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleClearGallery} disabled={loading}>
                  Clear all
                </button>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                gap: 12,
              }}>
                {galleryImages.map((file, index) => (
                  <div key={`${file.name}-${file.lastModified}-${index}`} style={{ position: 'relative' }}>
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
                    {labels.picker(file, loading)}
                    <button
                      type="button"
                      onClick={() => handleGalleryRemove(index)}
                      disabled={loading}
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
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="m-2">
          <ComparisonEditor photos={photos} value={comparison} onChange={setComparison} disabled={loading}/>
          <label>Video Type:</label>
          <div style={{ display: 'flex', gap: 24, marginTop: 8 }}>
            {['youtube', 'instagram'].map((type) => (
              <label key={type} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontWeight: formData.videoType === type ? 700 : 400 }}>
                <input
                  type="radio"
                  name="videoType"
                  value={type}
                  checked={formData.videoType === type}
                  onChange={handleChange}
                />
                {type === 'youtube' ? '▶️ YouTube' : '📸 Instagram'}
              </label>
            ))}
          </div>
        </div>
        <div className="m-2">
          <label htmlFor="videoURL">
            {formData.videoType === 'youtube' ? 'YouTube Embed URL' : 'Instagram Post URL'}:
          </label>
          <input
            className="form-control"
            type="url"
            id="videoURL"
            name="videoURL"
            value={formData.videoURL}
            onChange={handleChange}
            placeholder={formData.videoType === 'youtube'
              ? 'https://www.youtube.com/embed/VIDEO_ID'
              : 'https://www.instagram.com/p/POST_ID/'}
          />
        </div>
        <div className="m-2">
          <TourField value={formData.tourURL} onChange={tourURL=>setFormData(prev=>({...prev,tourURL}))}/>
          <label htmlFor="instagramURL">Instagram URL (optional):</label>
          <input
            className="form-control"
            type="url"
            id="instagramURL"
            name="instagramURL"
            value={formData.instagramURL}
            onChange={handleChange}
            placeholder="https://www.instagram.com/p/POST_ID/ or /reel/REEL_ID/"
          />
        </div>
        <div className="m-2">
          <label htmlFor="facebookURL">Facebook URL (optional):</label>
          <input
            className="form-control"
            type="url"
            id="facebookURL"
            name="facebookURL"
            value={formData.facebookURL}
            onChange={handleChange}
            placeholder="https://www.facebook.com/..."
          />
        </div>
        <div className="m-2">
          <label htmlFor="status">Project Status:</label>
          <select className="form-control" id="status" name="status" value={formData.status} onChange={handleChange}>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <button className="q-form-button mt-3" disabled={loading} type="submit">
          {loading ? 'Creating Project...' : 'Submit Project'}
        </button>

        {error && <h6 className="mt-4" style={{ color: 'red' }}>{error}</h6>}
      </form>
    </div>
  );
}

export default AddNewProject;
