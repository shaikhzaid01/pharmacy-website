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

let nicEditPromise: Promise<void> | null = null;

function loadNicEdit(): Promise<void> {
    if (window.nicEditor) return Promise.resolve();
    if (nicEditPromise) return nicEditPromise;

    nicEditPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://js.nicedit.com/nicEdit-latest.js';
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load NicEdit'));
        document.head.appendChild(script);
    });

    return nicEditPromise;
}

export default function NicEditor({ value, onChange, rows = 4, placeholder }: NicEditorProps) {
    const id = useId().replace(/:/g, '_');
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    useEffect(() => {
        let cancelled = false;
        let cleanup: (() => void) | undefined;

        void loadNicEdit()
            .then(() => {
                if (cancelled) return;
                const el = textareaRef.current;
                if (!el || !window.nicEditor) return;

                try {
                    const editor = new window.nicEditor({
                        buttonList: ['bold', 'italic', 'underline', 'ul', 'ol', 'link', 'unlink', 'removeformat'],
                    });
                    editor.panelInstance(id);
                    const instance = window.nicEditors?.findEditor(id);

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

                    cleanup = () => {
                        if (editableEl) {
                            editableEl.removeEventListener('input', syncValue);
                            editableEl.removeEventListener('blur', syncValue);
                        }
                        editor.removeInstance(id);
                    };
                } catch {
                    // Fallback to plain textarea if NicEdit fails to initialize
                }
            })
            .catch(() => {
                // Fallback to plain textarea if script fails to load
            });

        return () => {
            cancelled = true;
            cleanup?.();
        };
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
