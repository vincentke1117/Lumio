import type { CodeElement } from '@lumio/shared';

// Shiki integration will be added later; render plain code block for now
export function CodeRenderer({ element }: { element: CodeElement }) {
  return (
    <pre
      style={{
        background: '#1a1a2e',
        color: '#e0e0e0',
        padding: 16,
        borderRadius: 6,
        overflow: 'auto',
        fontSize: 13,
        lineHeight: 1.7,
        margin: 0,
      }}
    >
      <code>{element.code}</code>
    </pre>
  );
}
