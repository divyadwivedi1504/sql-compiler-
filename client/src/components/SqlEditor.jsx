import { useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';

// Schema used by autocomplete (shared by all editor instances)
let currentSchema = [];
let providerRegistered = false;

const KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'CREATE TABLE',
  'DROP TABLE', 'ALTER TABLE', 'JOIN', 'LEFT JOIN', 'INNER JOIN', 'ON', 'GROUP BY', 'ORDER BY', 'HAVING',
  'LIMIT', 'OFFSET', 'DISTINCT', 'AS', 'AND', 'OR', 'NOT', 'IN', 'LIKE', 'BETWEEN', 'IS NULL', 'COUNT',
  'SUM', 'AVG', 'MIN', 'MAX', 'ROUND', 'UNION', 'WITH', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'OVER',
  'PARTITION BY', 'RANK()', 'ROW_NUMBER()', 'PRIMARY KEY', 'INTEGER', 'TEXT', 'REAL', 'DESC', 'ASC',
];

function beforeMount(monaco) {
  monaco.editor.defineTheme('sqlforge', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: 'FF6B00', fontStyle: 'bold' },
      { token: 'predefined', foreground: 'C2410C' },
      { token: 'string', foreground: '16A34A' },
      { token: 'number', foreground: 'A855F7' },
      { token: 'comment', foreground: '9CA3AF', fontStyle: 'italic' },
      { token: 'operator', foreground: 'EA580C' },
    ],
    colors: {
      'editor.background': '#FFFFFF',
      'editor.lineHighlightBackground': '#FFF4EC',
      'editorCursor.foreground': '#FF6B00',
      'editor.selectionBackground': '#FFD8BF',
      'editorLineNumber.foreground': '#FDBA8C',
      'editorLineNumber.activeForeground': '#FF6B00',
      'editorIndentGuide.background1': '#FFE7D6',
    },
  });

  if (providerRegistered) return;
  providerRegistered = true;
  monaco.languages.registerCompletionItemProvider('sql', {
    provideCompletionItems: (model, position) => {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };
      const K = monaco.languages.CompletionItemKind;
      const suggestions = KEYWORDS.map((k) => ({ label: k, kind: K.Keyword, insertText: k, range }));
      currentSchema.forEach((t) => {
        suggestions.push({ label: t.name, kind: K.Struct, insertText: t.name, detail: `table · ${t.rowCount} rows`, range });
        t.columns.forEach((c) =>
          suggestions.push({ label: c.name, kind: K.Field, insertText: c.name, detail: `${t.name}.${c.name} (${c.type})`, range })
        );
      });
      return { suggestions };
    },
  });
}

export default function SqlEditor({ value, onChange, onRun, onFormat, schema = [], fontSize = 15, editorRef }) {
  const runRef = useRef(onRun);
  const formatRef = useRef(onFormat);
  runRef.current = onRun;
  formatRef.current = onFormat;

  useEffect(() => {
    currentSchema = schema;
  }, [schema]);

  const handleMount = (editor, monaco) => {
    if (editorRef) editorRef.current = editor;
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current?.());
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyF, () => formatRef.current?.());
    editor.focus();
  };

  return (
    <Editor
      height="100%"
      language="sql"
      theme="sqlforge"
      value={value}
      onChange={(v) => onChange(v ?? '')}
      beforeMount={beforeMount}
      onMount={handleMount}
      loading={<div className="editor-loading"><span className="spinner" /> Loading editor…</div>}
      options={{
        fontSize,
        fontFamily: 'JetBrains Mono, monospace',
        fontLigatures: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        cursorBlinking: 'smooth',
        cursorSmoothCaretAnimation: 'on',
        roundedSelection: true,
        padding: { top: 16 },
        automaticLayout: true,
        wordWrap: 'on',
        renderLineHighlight: 'all',
      }}
    />
  );
}
