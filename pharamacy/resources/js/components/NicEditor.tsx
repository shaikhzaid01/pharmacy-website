import { useEffect, useId, useRef } from 'react';

interface NicEditorProps {
    value: string;
    onChange: (value: string) => void;
    rows?: number;
    placeholder?: string;
}

declare global {
    interface Window {
        nicEditor?: any;
        nicEditors?: {
            findEditor: (id: string) => any;
        };
    }
}

export default function NicEditor({ value, onChange, rows = 4, placeholder }: NicEditorProps) {
    const id = useId().replace(/:/g, '_');
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    useEffect(() => {
        const el = textareaRef.current;
        if (!el || !window.nicEditor) return;

        let instance: any;
        try {
            const editor = new window.nicEditor({
                buttonList: ['bold', 'italic', 'underline', 'ul', 'ol', 'link', 'unlink', 'removeformat'],
            });
            editor.panelInstance(id);
            instance = window.nicEditors?.findEditor(id);

            const syncValue = () => {
                if (instance) {
                    onChangeRef.current(instance.getContent());
                }
            };

            const editableEl = instance?.elm;
            if (editableEl) {
                editableEl.addEventListener('input', syncValue);
                editableEl.addEventListener('blur', syncValue);
            }

            return () => {
                if (editableEl) {
                    editableEl.removeEventListener('input', syncValue);
                    editableEl.removeEventListener('blur', syncValue);
                }
                editor.removeInstance(id);
            };
        } catch {
            // Fallback to plain textarea if NicEdit fails to initialize
        }
    }, [id]);

    return (
        <div className="rounded-xl border border-slate-300 bg-white overflow-hidden">
            <textarea
                id={id}
                ref={textareaRef}
                rows={rows}
                defaultValue={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full px-3.5 py-2.5 text-[15px] focus:outline-none min-h-[100px]"
            />
        </div>
    );
}
