import { useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { adminAuthHeaders } from '../../utils/adminAuth';

function Selector({ label, value, onChange, disabled }) {
    return <select aria-label={'Category for ' + label} className="form-select form-select-sm mt-2"
        style={{width:'100%',minWidth:0,paddingLeft:5,paddingRight:18,backgroundPosition:'right 3px center'}}
        disabled={disabled} value={value} onChange={e=>onChange(e.target.value)}>
        <option value="">Unlabelled</option>
        <option>Construction</option>
        <option>Interiors</option>
    </select>;
}

// Keep labels tied to files through removal, reordering and batched uploads.
export function usePhotoLabels() {
    const labels = useRef(new WeakMap());
    const read = file => labels.current.get(file) || '';
    return {
        read,
        batch: files => JSON.stringify(files.map(read)),
        picker: (file, disabled) => file && <Pending file={file} labels={labels.current} disabled={disabled}/>
    };
}

function Pending({file, labels, disabled}) {
    const [,refresh] = useState(0);
    return <Selector label={file.name} disabled={disabled} value={labels.get(file) || ''}
        onChange={value=>{labels.set(file,value);refresh(n=>n+1);}}/>;
}

export function SavedCategory({project,url,label,setProject}) {
    const [saving,setSaving] = useState(false);
    const save = async service => {
        setSaving(true);
        try {
            const response = await fetch('/api/data/photo-service/'+project._id,{
                method:'PATCH', headers:{...adminAuthHeaders(),'Content-Type':'application/json'},
                body:JSON.stringify({url,service})
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Unable to save category');
            setProject(p=>{
                const remaining = (p.photoServices || []).filter(item=>item.url!==url);
                return {...p,photoServices:remaining.concat(result.photoServices.filter(item=>item.url===url))};
            });
            toast.success('Photo category saved');
        } catch (error) { toast.error(error.message); }
        finally { setSaving(false); }
    };
    return <Selector label={label} disabled={saving} onChange={save}
        value={project.photoServices?.find(item=>item.url===url)?.service || ''}/>;
}
