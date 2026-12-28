import { useEffect, useRef } from 'react';
import DOMPurify from 'dompurify';

const HIGHLIGHTS = [
    { label: 'Yellow', color: '#fff59d' },
    { label: 'Gold', color: '#f3e2b3' },
    { label: 'Green', color: '#c8e6c9' },
    { label: 'Blue', color: '#bbdefb' },
    { label: 'Pink', color: '#ffcdd2' },
];

const ALLOWED_TAGS = ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'ul', 'ol', 'li', 'span', 'div'];
const ALLOWED_ATTR = ['style'];

export const sanitizeNotes = (html = '') =>
    DOMPurify.sanitize(String(html || ''), { ALLOWED_TAGS, ALLOWED_ATTR });

export const notesHasContent = (html = '') =>
    Boolean(String(html || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim());

export const notesPlainText = (html = '') =>
    String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const exec = (command, value = null) => {
    document.execCommand('styleWithCSS', false, true);
    document.execCommand(command, false, value);
};

const ToolBtn = ({ active, onClick, title, children }) => (
    <button
        type="button"
        title={title}
        onMouseDown={(e) => {
            e.preventDefault();
            onClick();
        }}
        style={{
            minWidth: 32,
            height: 30,
            border: `1px solid ${active ? '#111' : '#eadfb8'}`,
            background: active ? '#111' : '#fff',
            color: active ? '#fff' : '#111',
            borderRadius: 6,
            fontWeight: 800,
            fontSize: 12,
            lineHeight: 1,
            cursor: 'pointer',
            padding: '0 8px',
        }}
    >
        {children}
    </button>
);

const NotesEditor = ({ value = '', onChange, placeholder = 'Add notes for this quotation…' }) => {
    const ref = useRef(null);

    useEffect(() => {
        if (!ref.current) return;
        if (document.activeElement === ref.current) return;
        const next = value || '';
        if (ref.current.innerHTML !== next) ref.current.innerHTML = next;
    }, [value]);

    const emit = () => {
        if (!ref.current) return;
        onChange(ref.current.innerHTML);
    };

    return (
        <div style={{ border: '1px solid #eadfb8', borderRadius: 10, overflow: 'hidden', background: '#fff' }}>
            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                padding: 8,
                background: '#f7f4ea',
                borderBottom: '1px solid #eadfb8',
                alignItems: 'center',
            }}>
                <ToolBtn title="Bold" onClick={() => { exec('bold'); emit(); }}><b>B</b></ToolBtn>
                <ToolBtn title="Italic" onClick={() => { exec('italic'); emit(); }}><i>I</i></ToolBtn>
                <ToolBtn title="Underline" onClick={() => { exec('underline'); emit(); }}><u>U</u></ToolBtn>
                <span style={{ width: 1, height: 18, background: '#eadfb8', margin: '0 2px' }} />
                {HIGHLIGHTS.map((item) => (
                    <ToolBtn
                        key={item.color}
                        title={`Highlight ${item.label}`}
                        onClick={() => { exec('hiliteColor', item.color); emit(); }}
                    >
                        <span style={{
                            display: 'inline-block',
                            width: 12,
                            height: 12,
                            borderRadius: 3,
                            background: item.color,
                            border: '1px solid #cfc6b0',
                        }} />
                    </ToolBtn>
                ))}
                <ToolBtn title="Remove highlight" onClick={() => { exec('hiliteColor', 'transparent'); emit(); }}>
                    ✕
                </ToolBtn>
                <span style={{ width: 1, height: 18, background: '#eadfb8', margin: '0 2px' }} />
                <ToolBtn title="Bullet points" onClick={() => { exec('insertUnorderedList'); emit(); }}>• List</ToolBtn>
                <ToolBtn title="Numbered points" onClick={() => { exec('insertOrderedList'); emit(); }}>1. List</ToolBtn>
                <ToolBtn title="Clear formatting" onClick={() => { exec('removeFormat'); emit(); }}>Clear</ToolBtn>
            </div>
            <div
                ref={ref}
                className="villa-notes-editor"
                contentEditable
                suppressContentEditableWarning
                data-placeholder={placeholder}
                onInput={emit}
                onBlur={emit}
                style={{
                    minHeight: 96,
                    padding: '10px 12px',
                    fontSize: 14,
                    lineHeight: 1.5,
                    outline: 'none',
                    color: '#111',
                }}
            />
            <style>{`
                .villa-notes-editor:empty:before {
                    content: attr(data-placeholder);
                    color: #999;
                }
                .villa-notes-editor ul,
                .villa-notes-editor ol {
                    margin: 6px 0;
                    padding-left: 22px;
                }
                .villa-notes-editor p { margin: 0 0 6px; }
            `}</style>
        </div>
    );
};

export default NotesEditor;
