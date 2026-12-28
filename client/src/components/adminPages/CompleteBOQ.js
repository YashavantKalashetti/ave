import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import QuoteShell from './quotes/QuoteShell';
import { adminAuthHeaders } from '../../utils/adminAuth';
import './completeBoq.css';

const api = '/api/complete-boq';
const categories = ['materials', 'labour'];
const line = () => ({ name: '', unit: '', quantity: '', rate: '' });
const work = () => ({ name: '', materials: [], labour: [] });
const blank = () => ({ project: '', client: '', location: '', gst: '', works: [work()] });
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const money = paise => currency.format(paise / 100);
const amount = row => Math.round(Math.round(row.quantity * 1000) * Math.round(row.rate * 100) / 1000);
const sum = rows => rows.reduce((total, row) => total + amount(row), 0);
const replace = (list, i, value) => list.map((entry, index) => index === i ? value : entry);

export function calculateProject({ works, gst }) {
    const costs = works.map(item => {
        const materials = sum(item.materials);
        const labour = sum(item.labour);
        return { materials, labour, total: materials + labour };
    });
    const materials = costs.reduce((n, item) => n + item.materials, 0);
    const labour = costs.reduce((n, item) => n + item.labour, 0);
    const subtotal = materials + labour;
    const tax = Math.round(subtotal * Math.round(gst * 100) / 10000);
    return { costs, materials, labour, subtotal, tax, total: subtotal + tax };
}

function CostLines({ type, rows, change }) {
    const material = type === 'materials';
    const label = material ? 'material' : 'labour';
    return <section className="cost-lines">
        <div className="cost-heading">
            <strong>{material ? 'Materials' : 'Labour'} · {money(sum(rows))}</strong>
            <button type="button" onClick={() => change([...rows, line()])}>+ Add {label}</button>
        </div>
        {rows.map((row, i) => {
            const field = (key, title, placeholder, step) => (
                <label>{title}
                    <input required type={step ? 'number' : 'text'} min={step ? 0 : undefined}
                        step={step} inputMode={step ? 'decimal' : undefined} value={row[key]}
                        placeholder={placeholder} onChange={e => change(replace(rows, i, { ...row, [key]: e.target.value }))} />
                </label>
            );
            return <div className="cost-row" key={i}>
                {field('name', material ? 'Material' : 'Labour / trade', material ? 'e.g. Cement' : 'e.g. Mason')}
                {field('unit', 'Unit', material ? 'bag' : 'day')}
                {field('quantity', 'Quantity', '0', '0.001')}
                {field('rate', 'Rate / unit (₹)', '0.00', '0.01')}
                <div>Amount<div>{money(amount(row))}</div></div>
                <button type="button" aria-label={`Remove ${label} ${i+1}`} onClick={() => change(rows.filter((_, j) => i !== j))}>Remove</button>
            </div>;
        })}
    </section>;
}

export default function CompleteBOQ() {
    const [form, setForm] = useState(blank);
    const [saved, setSaved] = useState([]);
    const [busy, setBusy] = useState(false);
    const [dirty, setDirty] = useState(false);
    const totals = calculateProject(form);
    useEffect(() => {
        const controller = new AbortController();
        fetch(api, { headers: adminAuthHeaders(), signal: controller.signal })
            .then(async res => {
                const data = await res.json();
                if (!res.ok) throw new Error(data.error);
                if (!controller.signal.aborted) setSaved(data.estimates);
            }).catch(err => { if (!controller.signal.aborted) toast.error(err.message); });
        return () => controller.abort();
    }, []);

    function update(patch) {
        setDirty(true);
        setForm({ ...form, ...patch });
    }
    function openProject(project) {
        if (dirty && !window.confirm('Discard unsaved changes?')) return;
        setForm(project || blank());
        setDirty(false);
    }
    async function save(event) {
        event.preventDefault();
        if (busy) return;
        if (form.works.some(w => !w.materials.length && !w.labour.length)) {
            return toast.warn('Add materials or labour to each work before saving.');
        }
        setBusy(true);
        try {
            const res = await fetch(form._id ? api + '/' + form._id : api, {
                method: form._id ? 'PUT' : 'POST',
                headers: { ...adminAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...form, gst: Number(form.gst) })
            });
            const { estimate, error } = await res.json();
            if (!res.ok) throw new Error(error);
            setForm(estimate);
            setSaved(list => [estimate, ...list.filter(p => p._id !== estimate._id)]);
            setDirty(false);
            toast.success('Complete BOQ saved');
        } catch (err) {
            toast.error(err.message);
        } finally { setBusy(false); }
    }

    return <QuoteShell title="Complete BOQ" subtitle="Enter quantities and unit rates for each work. Add GST when the project costs are ready.">
        <form className="complete-boq" onSubmit={save}>
            <fieldset disabled={busy}>
                <div className="cost-panel">
                    <div className="cost-heading">
                        <select aria-label="Open saved project" value={form._id || ''} onChange={e => openProject(saved.find(p => p._id === e.target.value))}>
                            <option value="">New project</option>
                            {saved.map(p => <option key={p._id} value={p._id}>{p.project} · {p.client || p.location} · {money(Math.round(p.grandTotal * 100))}</option>)}
                        </select>
                        <button type="button" onClick={() => openProject()}>+ New project</button>
                    </div>
                    <div className="cost-fields">
                        {Object.entries({ project: 'Project name *', client: 'Client', location: 'Site location' }).map(([key, label]) =>
                            <label key={key}>{label}<input required={key === 'project'} value={form[key]} onChange={e => update({ [key]: e.target.value })}/></label>)}
                    </div>
                </div>
                <div className="cost-layout">
                    <div>
                        {form.works.map((item, i) => {
                            const change = patch => update({ works: replace(form.works, i, { ...item, ...patch }) });
                            return <article className="cost-panel" key={i}>
                                <div className="cost-heading">
                                    <label>Work {i+1} *
                                        <input required placeholder="e.g. Foundation" value={item.name} onChange={e => change({ name: e.target.value })}/>
                                    </label>
                                    {form.works.length > 1 && <button type="button" onClick={() => {
                                        if (window.confirm('Remove this work and all its costs?')) update({ works: form.works.filter((_, j) => i !== j) });
                                    }}>Remove work</button>}
                                </div>
                                {categories.map(type => <CostLines key={type} type={type} rows={item[type]} change={rows => change({ [type]: rows })}/>)}
                                <div className="cost-heading work-total">Work total <strong>{money(totals.costs[i].total)}</strong></div>
                            </article>;
                        })}
                        <button type="button" onClick={() => update({ works: [...form.works, work()] })}>+ Add work</button>
                    </div>
                    <aside className="cost-panel cost-summary">
                        <h5>Project cost</h5>
                        {form.works.map((w, i) => <div className="cost-heading" key={i}>
                            <span>{w.name || 'Work ' + (i+1)}</span>{money(totals.costs[i].total)}
                        </div>)}
                        <hr/>
                        <div className="cost-heading">Materials <strong>{money(totals.materials)}</strong></div>
                        <div className="cost-heading">Labour <strong>{money(totals.labour)}</strong></div>
                        <div className="cost-heading">Subtotal <strong>{money(totals.subtotal)}</strong></div>
                        <label>GST (%) · optional
                            <input type="number" min="0" max="100" step="0.01" inputMode="decimal" placeholder="0" value={form.gst} onChange={e => update({ gst: e.target.value })}/>
                        </label>
                        <div className="cost-heading">GST amount <strong>{money(totals.tax)}</strong></div>
                        <div className="cost-heading work-total">Grand total <strong>{money(totals.total)}</strong></div>
                        <button type="submit">{busy ? 'Saving…' : form._id ? 'Save changes' : 'Save Complete BOQ'}</button>
                    </aside>
                </div>
            </fieldset>
        </form>
    </QuoteShell>;
}
