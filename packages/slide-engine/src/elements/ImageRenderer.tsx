import type { ImageElement } from '@lumio/shared';

export function ImageRenderer({ element }: { element: ImageElement }) {
  const { src, alt, style } = element;
  return (
    <img
      src={src}
      alt={alt}
      style={{
        width: style.width ?? '100%',
        height: style.height ?? 'auto',
        objectFit: (style.objectFit as React.CSSProperties['objectFit']) ?? 'contain',
      }}
    />
  );
}
