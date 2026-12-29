import { useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DeleteIcon from '@mui/icons-material/Delete';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import { adminAuthHeaders, appendAdminToken, getAdminToken } from '../../utils/adminAuth';

const ManagePartners = () => {
    const { dispatch } = useContext(AuthContext);
    const navigate = useNavigate();
    const [partners, setPartners]   = useState([]);
    const [loading, setLoading]     = useState(false);
    const [logoFile, setLogoFile]   = useState(null);
    const [preview, setPreview]     = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const token = () => getAdminToken();

    const fetchPartners = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/partners/');
            if (res.ok) {
                const { partners } = await res.json();
                setPartners(partners);
            }
        } catch (e) {
            toast.error(e.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPartners(); }, []);

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        setLogoFile(file);
        setPreview(file ? URL.createObjectURL(file) : null);
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!logoFile) return toast.warn('Please select an image');

        const authToken = getAdminToken();
        if (!authToken) {
            toast.error('Please sign in again');
            dispatch({ type: 'LOGOUT' });
            navigate('/admin/login');
            return;
        }

        const formData = new FormData();
        formData.append('logo', logoFile);
        appendAdminToken(formData);

        try {
            setSubmitting(true);
            toast.loading('Uploading...');
            const res = await fetch('/api/partners/', {
                method: 'POST',
                headers: adminAuthHeaders(),
                body: formData,
            });
            toast.dismiss();
            if (res.ok) {
                toast.success('Partner image added!');
                setLogoFile(null);
                setPreview(null);
                fetchPartners();
            } else {
                const { error } = await res.json();
                if (res.status === 401) {
                    dispatch({ type: 'LOGOUT' });
                    toast.error('Please sign in again');
                    navigate('/admin/login');
                    return;
                }
                toast.error(error || 'Failed to add partner');
            }
        } catch (e) {
            toast.dismiss();
            toast.error(e.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Remove this partner image?')) return;
        try {
            const res = await fetch(`/api/partners/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token()}` },
            });
            if (res.ok) {
                const { cleanupWarning } = await res.json();
                if (cleanupWarning) toast.warn(cleanupWarning);
                else toast.success('Partner removed');
                setPartners(p => p.filter(x => x._id !== id));
            } else {
                const { error } = await res.json();
                toast.error(error || 'Delete failed');
            }
        } catch (e) {
            toast.error(e.message);
        }
    };

    return (
        <div className="container mt-4 mb-5">
            <h2 style={{ borderBottom: '3px solid #c8a96e', paddingBottom: 8, marginBottom: 28 }}>
                Manage Trusted Partners
            </h2>

            {/* Add form */}
            <div style={{ background: '#f8f5f0', borderRadius: 8, padding: 24, marginBottom: 36, maxWidth: 420 }}>
                <h5 style={{ marginBottom: 16 }}>Add Partner Image</h5>
                <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div>
                        <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>Select Image *</label>
                        <input
                            className="form-control mt-1"
                            type="file"
                            accept="image/*"
                            onChange={handleLogoChange}
                        />
                        {preview && (
                            <img
                                src={preview} alt="preview"
                                style={{ marginTop: 10, height: 70, objectFit: 'contain', borderRadius: 4, border: '1px solid #ddd', padding: 4, background: '#fff' }}
                            />
                        )}
                    </div>
                    <button
                        className="btn btn-warning"
                        type="submit"
                        disabled={submitting}
                        style={{ fontWeight: 700, alignSelf: 'flex-start' }}
                    >
                        {submitting ? 'Uploading...' : '+ Add Image'}
                    </button>
                </form>
            </div>

            {/* Partners grid */}
            <h5 style={{ marginBottom: 16 }}>Current Partner Images ({partners.length})</h5>
            {loading && <p>Loading...</p>}
            {!loading && partners.length === 0 && <p style={{ color: '#888' }}>No partner images added yet.</p>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
                {partners.map(partner => (
                    <div key={partner._id} style={{
                        background: '#fff', border: '1px solid #e0d9d0', borderRadius: 8,
                        padding: 12, width: 160, textAlign: 'center',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
                    }}>
                        <img
                            src={partner.logo} alt="partner"
                            style={{ height: 64, maxWidth: 130, objectFit: 'contain' }}
                        />
                        <button
                            onClick={() => handleDelete(partner._id)}
                            style={{
                                background: '#dc2626', color: '#fff', border: 'none',
                                borderRadius: 4, padding: '4px 10px', cursor: 'pointer',
                                fontSize: '0.75rem', fontWeight: 700,
                                display: 'flex', alignItems: 'center', gap: 4,
                            }}
                        >
                            <DeleteIcon fontSize="small" /> Remove
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ManagePartners;
