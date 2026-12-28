import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Loading from "../partials/Loader";
import { toast } from "react-toastify";
import Button from '@mui/material/Button';

const defaultReply = (name) => `Hello ${name?.trim() || 'there'},

Thank you for reaching out to AVE Construction and Interiors. We'd be happy to help with your project.


If you have any questions, please reply to this email. You can also reach us by phone or WhatsApp at +91 7676751561.

Warm regards,
The AVE Construction and Interiors Team`;

const IndividualQuotation = () => {
    const { id } = useParams();

    const navigate = useNavigate()

    const [quotation, setQuotations] = useState()
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('')
    const [draft, setDraft] = useState(null)
    const replyMessage = draft?.id === id ? draft.message : defaultReply(quotation?.name)

    const [attachments, setAttachments] = useState(null);
    const files = attachments?.id === id ? attachments.files : [];
    const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
    const overLimit = totalBytes > 15 * 1024 * 1024 || files.length > 10;
    const [actionLoading, setActionLoading] = useState(false);

    const token = () => JSON.parse(localStorage.getItem('user'))?.token;

    const handleFileChange = (event) => {
        const added = Array.from(event.target.files);
        event.target.value = '';
        if (added.length) setAttachments({ id, files: [...files, ...added] });
    };

    const handleMarkComplete = async () => {
        try {
            setActionLoading(true);
            const res = await fetch(`/api/data/quotation-status/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
                body: JSON.stringify({ status: 'completed' }),
            });
            if (res.ok) {
                toast.success('Marked as completed');
                setQuotations(q => ({ ...q, status: 'completed' }));
            } else {
                const { error } = await res.json();
                toast.error(error || 'Update failed');
            }
        } catch (e) {
            toast.error(e.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Delete this quotation permanently?')) return;
        try {
            setActionLoading(true);
            const res = await fetch(`/api/data/quotation/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token()}` },
            });
            if (res.ok) {
                toast.success('Quotation deleted');
                navigate('/admin/quotations');
            } else {
                const { error } = await res.json();
                toast.error(error || 'Delete failed');
            }
        } catch (e) {
            toast.error(e.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleReply = async (e) => {
        e.preventDefault();
        if (actionLoading || !quotation?.email) return;
        if (!replyMessage.trim()) return toast.warn('Enter a reply message.');
        if (overLimit) return;
        try {
            setActionLoading(true)
            const user = JSON.parse(localStorage.getItem('user'))

            const formData = new FormData()
            formData.append('replyMessage', replyMessage)
            files.forEach(file => formData.append('selectedFile', file))

            const response = await fetch(`/api/data/quotation/${id}`,{
                method:"POST",
                body: formData,
                headers: {
                    "Authorization": `Bearer ${user?.token}`
                    // DO NOT set Content-Type — browser sets it with correct boundary
                }
            })

            const result = await response.json()
            if (!response.ok) return toast.error(result.error)
            if (result.warning) toast.warn(result.warning)
            else toast.success(result.msg)
            navigate('/admin/quotations')
        } catch {
            toast.error('Could not confirm the reply. Check Sent before retrying.')
        } finally {
            setActionLoading(false)
        } 
        
    }
    
    useEffect(() => {
        (async () => {
          try {
            setLoading(true)
            setError('')
            const user = JSON.parse(localStorage.getItem('user'))
            const response = await fetch(`/api/data/quotation/${id}`,{
                method:"Get",
                headers: { 'Authorization': `Bearer ${user?.token}` },
            }) 

            if(response.ok){
                const { quotations } = await response.json()
                setQuotations(quotations[0])
            }else if(!response.ok){
                const { error } = await response.json()
                setError(error)
            }

          } catch (error) {
            setError(error.message)
          }finally{
            setLoading(false)
          } 

        })();
      }, [id]);

      if(loading){
        return(
            <Loading bgColor={"black"} color={"black"} title={"Fetching"}/>
        )
      }

      if(error){
        return(
            <h1 className="container mt-5">{error}</h1>
        )
      }

    const GOLD = '#c8a96e';
    const isPending = quotation?.status !== 'completed';

    return (
        <div style={{ background: '#f5f5f7', minHeight: '100vh', padding: '40px 20px 60px' }}>
            <div style={{ maxWidth: 760, margin: '0 auto' }}>

                {/* Header */}
                <div style={{ marginBottom: 28 }}>
                    <p style={{ color: GOLD, fontWeight: 700, letterSpacing: '0.18em', fontSize: '0.75rem', margin: '0 0 4px' }}>ADMIN · QUOTATION</p>
                    <h2 style={{ fontWeight: 800, color: '#1d1d1f', margin: '0 0 16px', fontSize: 'clamp(1.3rem,3vw,1.8rem)' }}>
                        {quotation?.name}
                    </h2>

                    {/* Status + actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span style={{
                            background: isPending ? '#fef3c7' : '#dcfce7',
                            color: isPending ? '#d97706' : '#16a34a',
                            fontWeight: 700, fontSize: '0.72rem',
                            padding: '4px 14px', borderRadius: 20, letterSpacing: '0.06em',
                            border: `1px solid ${isPending ? '#fde68a' : '#bbf7d0'}`,
                        }}>
                            {isPending ? '⏳ Pending' : '✓ Completed'}
                        </span>
                        {isPending && (
                            <button disabled={actionLoading} onClick={handleMarkComplete} style={{
                                background: '#16a34a', color: '#fff', border: 'none',
                                borderRadius: 7, padding: '7px 18px', fontWeight: 700,
                                fontSize: '0.8rem', cursor: 'pointer',
                            }}>
                                ✓ Mark as Completed
                            </button>
                        )}
                        <button disabled={actionLoading} onClick={handleDelete} style={{
                            background: '#fff', color: '#dc2626',
                            border: '1.5px solid #dc2626',
                            borderRadius: 7, padding: '6px 18px', fontWeight: 700,
                            fontSize: '0.8rem', cursor: 'pointer',
                        }}>
                            🗑 Delete
                        </button>
                    </div>
                </div>

                {/* Details card */}
                <div style={{
                    background: '#fff', borderRadius: 12,
                    border: '1.5px solid #e8e8ed',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                    padding: '28px 32px', marginBottom: 24,
                }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px 40px' }}>
                        {[
                            { label: 'CLIENT NAME',   value: quotation?.name },
                            { label: 'EMAIL',         value: quotation?.email },
                            { label: 'MOBILE',        value: quotation?.mobileNo },
                            { label: 'LOCATION',      value: quotation?.location },
                            { label: 'DIMENSIONS',    value: quotation?.dimensions },
                        ].map(({ label, value }) => value ? (
                            <div key={label}>
                                <p style={{ margin: '0 0 3px', fontSize: '0.72rem', color: '#6e6e73', fontWeight: 700, letterSpacing: '0.1em' }}>{label}</p>
                                <p style={{ margin: 0, fontSize: '0.97rem', color: '#1d1d1f', fontWeight: 600 }}>{value}</p>
                            </div>
                        ) : null)}
                    </div>

                    {quotation?.requirements && (
                        <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid #e8e8ed' }}>
                            <p style={{ margin: '0 0 8px', fontSize: '0.72rem', color: '#6e6e73', fontWeight: 700, letterSpacing: '0.1em' }}>REQUIREMENTS</p>
                            <p style={{ margin: 0, color: '#1d1d1f', lineHeight: 1.7, fontSize: '0.95rem' }}>{quotation.requirements}</p>
                        </div>
                    )}
                </div>

                {/* Reply form */}
                <div style={{
                    background: '#fff', borderRadius: 12,
                    border: '1.5px solid #e8e8ed',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                    padding: '28px 32px',
                }}>
                    <h4 style={{ fontWeight: 700, color: '#1d1d1f', margin: '0 0 20px' }}>Reply to Client</h4>
                    <p>Send an email to <strong>{quotation?.email}</strong> and mark this enquiry completed.</p>
                    <form onSubmit={handleReply} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#6e6e73', letterSpacing: '0.1em', marginBottom: 6 }}>MESSAGE *</label>
                            <textarea
                                rows={14}
                                value={replyMessage}
                                onChange={e => setDraft({ id, message: e.target.value })}
                                required
                                placeholder="Type your reply…"
                                style={{
                                    width: '100%', padding: '10px 14px',
                                    border: '1.5px solid #d2d2d7', borderRadius: 8,
                                    fontSize: '0.9rem', color: '#1d1d1f',
                                    outline: 'none', boxSizing: 'border-box',
                                }}
                            />
                        </div>
                        <div>
                            <label htmlFor="reply-files" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#6e6e73', letterSpacing: '0.1em', marginBottom: 6 }}>ATTACHMENTS (optional)</label>
                            <input
                                id="reply-files"
                                type="file"
                                multiple
                                disabled={actionLoading}
                                onChange={handleFileChange}
                                className="form-control"
                                style={{ fontSize: '0.85rem' }}
                            />
                            <small className="d-block mt-2" aria-live="polite">
                                {files.length} of 10 files · {(totalBytes / 1048576).toFixed(2)} of 15 MB
                            </small>
                            {overLimit && <p role="alert" className="text-danger mt-2">Remove files to stay within 10 attachments and 15 MB total.</p>}
                            <ul className="list-unstyled mb-0">
                                {files.map((file, index) => (
                                    <li key={index} className="d-flex align-items-center gap-2 border-bottom py-2">
                                        <span style={{ flex: '1 1 120px', minWidth: 0, overflowWrap: 'anywhere' }}>
                                            {file.name}
                                            <small className="d-block text-muted">{Math.ceil(file.size / 1024)} KB</small>
                                        </span>
                                        <button type="button" className="btn btn-sm btn-outline-danger"
                                            disabled={actionLoading} aria-label={`Remove ${file.name}`}
                                            onClick={() => setAttachments({ id, files: files.filter((_, i) => i !== index) })}>
                                            Remove
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <button type="submit" disabled={actionLoading || overLimit || !quotation?.email} style={{
                            alignSelf: 'flex-start',
                            background: GOLD, color: '#fff', border: 'none',
                            borderRadius: 8, padding: '10px 28px',
                            fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer',
                        }}>
                            Send Reply
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
 
export default IndividualQuotation;
