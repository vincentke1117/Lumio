import type { HeadingElement } from '@lumio/shared';

export function HeadingRenderer({ element }: { element: HeadingElement }) {
  const { content, style } = element;
  return (
    <h1
      style={{
        fontSize: style.fontSize ?? 36,
        fontWeight: (style.fontWeight as React.CSSProperties['fontWeight']) ?? 'bold',
        color: style.color,
        textAlign: style.textAlign as React.CSSProperties['textAlign'],
        margin: 0,
      }}
    >
      {content}
    </h1>
  );
}
