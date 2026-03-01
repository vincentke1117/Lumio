import type { TextElement } from '@lumio/shared';

export function TextRenderer({ element }: { element: TextElement }) {
  const { content, style } = element;
  return (
    <p
      style={{
        fontSize: style.fontSize ?? 16,
        color: style.color,
        lineHeight: style.lineHeight ?? 1.6,
        margin: 0,
      }}
    >
      {content}
    </p>
  );
}
