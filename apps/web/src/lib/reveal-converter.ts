// apps/web/src/lib/reveal-converter.ts
import type { Slideshow, SlideElement } from '@lumio/shared';

/**
 * Convert a Slideshow object to reveal.js HTML markup
 */
export function convertToRevealMarkup(slideshow: Slideshow): string {
  return slideshow.slides
    .map((slide) => convertSlideToMarkup(slide))
    .join('\n');
}

function convertSlideToMarkup(slide: Slideshow['slides'][0]): string {
  const elementsMarkup = slide.elements
    .map((el) => convertElementToMarkup(el))
    .join('\n');

  const notesMarkup = slide.speakerNotes
    ? `<aside class="notes">${escapeHtml(slide.speakerNotes)}</aside>`
    : '';

  const transitionAttr = slide.transition
    ? `data-transition="${mapTransition(slide.transition)}"`
    : '';

  return `
<section ${transitionAttr}>
  ${elementsMarkup}
  ${notesMarkup}
</section>`.trim();
}

function convertElementToMarkup(element: SlideElement): string {
  switch (element.type) {
    case 'heading':
      return `<h1>${escapeHtml(element.content)}</h1>`;

    case 'text':
      return `<p>${escapeHtml(element.content)}</p>`;

    case 'image':
      return `<img src="${escapeHtml(element.src)}" alt="${escapeHtml(element.alt || '')}" />`;

    case 'animation':
      const encodedParams = encodeURIComponent(JSON.stringify(element.params));
      return `<div
        class="lumio-animation-slot"
        data-animation-id="${element.id}"
        data-component="${element.component}"
        data-interactive="${element.interactive ? 'true' : 'false'}"
        data-params="${encodedParams}"
        style="width: 100%; min-height: 320px; aspect-ratio: 16 / 9;"
      ></div>`;

    case 'formula':
      return `<div class="formula" data-latex="${escapeHtml(element.latex)}"></div>`;

    case 'code':
      return `<pre><code class="language-${element.language || 'text'}">${escapeHtml(element.code)}</code></pre>`;

    default:
      return '';
  }
}

/**
 * Map our transition names to reveal.js transition names
 */
function mapTransition(transition: string): string {
  const transitionMap: Record<string, string> = {
    'slide-left': 'slide',
    'slide-right': 'slide',
    fade: 'fade',
    zoom: 'zoom',
    none: 'none',
  };
  return transitionMap[transition] || 'slide';
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
