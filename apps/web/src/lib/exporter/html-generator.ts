// apps/web/src/lib/exporter/html-generator.ts
import type { Slideshow } from '@lumio/shared';
import type { ExportOptions } from './types';
import { convertToRevealMarkup } from '../reveal-converter';

export async function generateHtml(
  slideshow: Slideshow,
  options: ExportOptions
): Promise<string> {
  const slidesMarkup = convertToRevealMarkup(slideshow);

  const css = await loadRevealCss(options);
  const js = options.offlineMode === 'full' ? await loadRevealJs() : '';

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(slideshow.meta.title)}</title>

    <style>
        /* Reset and base styles */
        *, *::before, *::after {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        html, body {
            height: 100%;
            width: 100%;
            overflow: hidden;
        }

        /* Reveal.js styles */
${css}
    </style>
</head>
<body>
    <div class="reveal">
        <div class="slides">
            ${slidesMarkup}
        </div>
    </div>

    ${options.offlineMode === 'cdn' ? '<script src="https://cdnjs.cloudflare.com/ajax/libs/reveal.js/5.0.4/reveal.min.js"></script>' : `<script>${js}</script>`}
    <script>
        Reveal.initialize({
            embedded: false,
            hash: true,
            keyboard: true,
            controls: true,
            progress: true,
            center: true,
            transition: 'slide',
            backgroundTransition: 'fade'
        });
    </script>
</body>
</html>`;
}

async function loadRevealCss(options: ExportOptions): Promise<string> {
  if (options.offlineMode === 'cdn') {
    return `
        @import url('https://cdnjs.cloudflare.com/ajax/libs/reveal.js/5.0.4/reveal.min.css');
        @import url('https://cdnjs.cloudflare.com/ajax/libs/reveal.js/5.0.4/theme/black.min.css');`;
  }

  // For offline mode, return minimal inline styles
  return `
        .reveal {
            position: relative;
            height: 100%;
            font-family: 'Source Sans Pro', Helvetica, sans-serif;
            font-size: 42px;
            color: #fff;
        }
        .reveal .slides {
            position: relative;
            height: 100%;
            width: 100%;
        }
        .reveal .slides > section {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            opacity: 0;
            visibility: hidden;
            background: #000;
        }
        .reveal .slides > section.present {
            opacity: 1;
            visibility: visible;
        }
        .reveal h1, .reveal h2, .reveal h3, .reveal h4, .reveal h5, .reveal h6 {
            margin: 0 0 20px 0;
            color: #fff;
            font-family: 'Montserrat', Impact, sans-serif;
            font-weight: normal;
            line-height: 1.2;
            letter-spacing: -0.03em;
            text-transform: none;
            text-shadow: none;
            word-wrap: break-word;
        }
        .reveal h1 { font-size: 3.77em; }
        .reveal h2 { font-size: 2.11em; }
        .reveal h3 { font-size: 1.55em; }
        .reveal p { margin: 20px 0; line-height: 1.3; }
        .reveal .controls {
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 10;
        }
        .reveal .progress {
            position: fixed;
            bottom: 0;
            left: 0;
            width: 100%;
            height: 3px;
            background: rgba(255,255,255,0.2);
        }
        .reveal .progress span {
            display: block;
            height: 100%;
            background: #fff;
            transition: width 800ms cubic-bezier(0.26, 0.86, 0.44, 0.985);
        }
        .reveal .slide-number {
            position: fixed;
            bottom: 15px;
            right: 15px;
            font-size: 12px;
            color: rgba(255,255,255,0.5);
        }`;
}

async function loadRevealJs(): Promise<string> {
  // Return minimal reveal.js implementation for offline mode
  return `
        var Reveal = (function() {
            var slides = [];
            var currentIndex = 0;

            function init() {
                slides = document.querySelectorAll('.reveal .slides > section');
                showSlide(0);
                document.addEventListener('keydown', handleKeydown);
            }

            function showSlide(index) {
                if (index < 0) index = 0;
                if (index >= slides.length) index = slides.length - 1;
                currentIndex = index;

                slides.forEach(function(slide, i) {
                    slide.classList.remove('present', 'past', 'future');
                    if (i < index) slide.classList.add('past');
                    else if (i > index) slide.classList.add('future');
                    else slide.classList.add('present');
                });

                updateProgress();
            }

            function next() {
                if (currentIndex < slides.length - 1) {
                    showSlide(currentIndex + 1);
                }
            }

            function prev() {
                if (currentIndex > 0) {
                    showSlide(currentIndex - 1);
                }
            }

            function handleKeydown(e) {
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
                    e.preventDefault();
                    next();
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    prev();
                }
            }

            function updateProgress() {
                var progressBar = document.querySelector('.reveal .progress span');
                if (progressBar && slides.length > 1) {
                    progressBar.style.width = ((currentIndex / (slides.length - 1)) * 100) + '%';
                }
                var slideNumber = document.querySelector('.reveal .slide-number');
                if (slideNumber) {
                    slideNumber.textContent = (currentIndex + 1) + ' / ' + slides.length;
                }
            }

            return {
                initialize: function(opts) { init(); return Promise.resolve(this); },
                slide: function(index) { showSlide(index); return Promise.resolve(); },
                next: next,
                prev: prev,
                getIndices: function() { return { h: currentIndex, v: 0 }; },
                getTotalSlides: function() { return slides.length; }
            };
        })();`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
