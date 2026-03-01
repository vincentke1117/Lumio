import { type SlideshowDocument } from '@lumio/shared';

/**
 * Generates a self-contained HTML string for offline viewing of a slideshow.
 * The HTML inlines the slideshow JSON and minimal presentation runtime.
 */
export function generateOfflineHtml(slideshow: SlideshowDocument): string {
  const slideshowJson = JSON.stringify(slideshow);
  const title = slideshow.meta.title;

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — Lumio 离线版</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #000; color: #fff; font-family: system-ui, sans-serif; height: 100vh; display: flex; flex-direction: column; }
    #slide-container { flex: 1; display: flex; align-items: center; justify-content: center; padding: 16px; }
    #slide { background: #fff; color: #333; border-radius: 8px; width: 100%; max-width: min(100%, 177.78vh); aspect-ratio: 16/9; position: relative; overflow: hidden; padding: 48px; }
    .element-heading { font-size: 2em; font-weight: bold; margin-bottom: 0.5em; }
    .element-text { font-size: 1em; line-height: 1.6; margin-bottom: 0.5em; }
    .element-animation { background: #eff6ff; border: 2px dashed #93c5fd; border-radius: 8px; padding: 32px; text-align: center; color: #3b82f6; margin-bottom: 1em; }
    #controls { display: flex; align-items: center; justify-content: center; gap: 16px; padding: 12px; }
    button { background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3); color: #fff; padding: 8px 20px; border-radius: 6px; cursor: pointer; font-size: 14px; }
    button:hover { background: rgba(255,255,255,0.25); }
    button:disabled { opacity: 0.3; cursor: default; }
    #counter { font-size: 14px; min-width: 60px; text-align: center; }
    #watermark { position: fixed; bottom: 56px; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,0.4); color: rgba(255,255,255,0.6); font-size: 12px; padding: 4px 12px; border-radius: 999px; pointer-events: none; }
  </style>
</head>
<body>
  <div id="slide-container">
    <div id="slide"></div>
  </div>
  <div id="controls">
    <button id="prev" onclick="navigate(-1)">← 上一页</button>
    <span id="counter">1 / 1</span>
    <button id="next" onclick="navigate(1)">下一页 →</button>
  </div>
  <div id="watermark">由 Lumio 创建</div>

  <script>
    const slideshow = ${slideshowJson};
    let current = 0;

    function renderSlide(index) {
      const slide = slideshow.slides[index];
      const container = document.getElementById('slide');
      container.innerHTML = slide.elements.map(el => {
        if (el.type === 'heading') return '<h2 class="element-heading">' + escH(String(el.content)) + '</h2>';
        if (el.type === 'text') return '<p class="element-text">' + escH(String(el.content)) + '</p>';
        if (el.type === 'animation') return '<div class="element-animation"><b>' + escH(String(el.component || '动画')) + '</b><br><small>动画需在浏览器中运行</small></div>';
        return '';
      }).join('');
      document.getElementById('counter').textContent = (index + 1) + ' / ' + slideshow.slides.length;
      document.getElementById('prev').disabled = index === 0;
      document.getElementById('next').disabled = index === slideshow.slides.length - 1;
    }

    function navigate(dir) {
      current = Math.max(0, Math.min(slideshow.slides.length - 1, current + dir));
      renderSlide(current);
    }

    function escH(s) {
      return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    document.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === ' ') navigate(1);
      if (e.key === 'ArrowLeft') navigate(-1);
    });

    renderSlide(0);
  </script>
</body>
</html>`;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
