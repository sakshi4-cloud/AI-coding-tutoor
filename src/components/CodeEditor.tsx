import { useEffect, useRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter } from '@codemirror/view';
import { defaultKeymap, indentWithTab, history, historyKeymap } from '@codemirror/commands';
import { indentOnInput, bracketMatching } from '@codemirror/language';
import { autocompletion, completionKeymap } from '@codemirror/autocomplete';
import { java } from '@codemirror/lang-java';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';
import type { Language } from '../types/tutor';

interface CodeEditorProps {
  value: string;
  onChange: (next: string) => void;
  language: Language;
  minHeight?: string;
  readOnly?: boolean;
}

function getLanguageExtension(language: Language) {
  switch (language) {
    case 'Java':
      return java();
    case 'Python':
      return python();
    case 'C':
    case 'C++':
      return cpp();
    case 'JavaScript':
      return javascript();
  }
}

export function CodeEditor({
  value,
  onChange,
  language,
  minHeight = '340px',
  readOnly = false,
}: CodeEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const langCompartment = useRef(new Compartment());
  const readOnlyCompartment = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!hostRef.current) return;

    const customTheme = EditorView.theme({
      '&': {
        backgroundColor: '#0A1124',
        color: '#E2E8F0',
        fontSize: '13.5px',
        minHeight,
        fontFamily: 'var(--font-mono)',
      },
      '.cm-scroller': {
        overflow: 'auto',
        minHeight,
        fontFamily: 'var(--font-mono)',
        lineHeight: '1.6',
      },
      '.cm-gutters': {
        backgroundColor: '#080E1E',
        color: '#64748B',
        borderRight: '1px solid #1E293B',
        paddingRight: '6px',
      },
      '.cm-activeLineGutter': {
        backgroundColor: '#111C33',
        color: '#93C5FD',
      },
      '.cm-activeLine': {
        backgroundColor: 'rgba(59, 130, 246, 0.08)',
      },
      '&.cm-focused': {
        outline: 'none',
      },
    });

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        indentOnInput(),
        bracketMatching(),
        autocompletion(),
        oneDark,
        customTheme,
        langCompartment.current.of(getLanguageExtension(language)),
        readOnlyCompartment.current.of(EditorState.readOnly.of(readOnly)),
        keymap.of([...defaultKeymap, ...historyKeymap, ...completionKeymap, indentWithTab]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: hostRef.current,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [minHeight]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: langCompartment.current.reconfigure(getLanguageExtension(language)),
    });
  }, [language]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: readOnlyCompartment.current.reconfigure(EditorState.readOnly.of(readOnly)),
    });
  }, [readOnly]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div
      ref={hostRef}
      className="w-full overflow-hidden rounded-lg border border-slate-800 bg-[#0A1124]"
      aria-label={`${language} code editor`}
    />
  );
}
