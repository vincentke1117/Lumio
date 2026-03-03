# reveal.js 集成实施计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 将现有 slide-engine 替换为 reveal.js，保留 15 个动画组件，支持在线展示和离线导出。

**Architecture:** reveal.js 作为幻灯片框架，通过 React Portal 将动画组件嵌入到 reveal.js 的 HTML 结构中。JSON Schema 作为中间数据格式保持不变，新增转换层将 JSON 转为 reveal.js markup。

**Tech Stack:** reveal.js 5.x, React 18, React Portal, Zustand, Next.js 14, Supabase

**Design Doc:** `docs/plans/2026-03-03-revealjs-integration-design.md`

---

## Phase 1: 基础集成

### Task 1: 安装 reveal.js 依赖

**Files:**
- Modify: `apps/web/package.json`

**Step 1: 在 apps/web 安装 reveal.js**

```bash
cd apps/web && pnpm add reveal.js @types/reveal.js
```

**Step 2: 验证安装成功**

```bash
pnpm list reveal.js
```

Expected: `reveal.js 5.x.x`

**Step 3: Commit**

```bash
git add apps/web/package.json apps/web/pnpm-lock.yaml
git commit -m "chore(web): add reveal.js dependency"
```

---

### Task 2: 创建 reveal.js 配置文件

**Files:**
- Create: `apps/web/src/lib/reveal-config.ts`

**Step 1: 创建配置文件**

```typescript
// apps/web/src/lib/reveal-config.ts
import type { Config as RevealConfig } from 'reveal.js';

export const defaultRevealConfig: RevealConfig = {
  embedded: false,
  hash: true,
  respondToHashChanges: true,
  keyboard: true,
  overview: true,
  progress: true,
  slideNumber: 'c/t',
  center: true,
  transition: 'slide',
  transitionSpeed: 'default',
  backgroundTransition: 'fade',
  controls: true,
  controlsTutorial: false,
  controlsLayout: 'bottom-right',
  controlsBackArrows: 'visible',
  help: true,
  plugins: [],
};

export const embeddedRevealConfig: RevealConfig = {
  ...defaultRevealConfig,
  embedded: true,
  controls: false,
  progress: false,
  slideNumber: false,
};

export const presentationRevealConfig: RevealConfig = {
  ...defaultRevealConfig,
  embedded: false,
  controls: true,
  progress: true,
  slideNumber: true,
};
```

**Step 2: Commit**

```bash
git add apps/web/src/lib/reveal-config.ts
git commit -m "feat(web): add reveal.js configuration"
```

---

### Task 3: 创建 JSON → reveal.js HTML 转换器

**Files:**
- Create: `apps/web/src/lib/reveal-converter.ts`
- Test: `apps/web/src/lib/__tests__/reveal-converter.test.ts`

**Step 1: 编写测试用例**

```typescript
// apps/web/src/lib/__tests__/reveal-converter.test.ts
import { describe, it, expect } from 'vitest';
import { convertToRevealMarkup } from '../reveal-converter';
import type { Slideshow } from '@lumio/shared';

describe('convertToRevealMarkup', () => {
  const mockSlideshow: Slideshow = {
    id: 'test-id',
    version: 1,
    meta: {
      title: 'Test Slideshow',
      subject: 'physics',
      grade: 'senior_1',
      theme: 'dark',
      createdAt: '2026-03-03T00:00:00Z',
      updatedAt: '2026-03-03T00:00:00Z',
    },
    slides: [
      {
        id: 'slide-1',
        layout: 'default',
        elements: [
          { type: 'heading', level: 1, content: 'Hello World' },
          { type: 'text', content: 'This is a test slide.' },
        ],
        steps: [],
        transition: 'slide',
      },
      {
        id: 'slide-2',
        layout: 'default',
        elements: [
          {
            type: 'animation',
            component: 'ForceVector',
            params: { force: 100, angle: 45 },
            width: '100%',
            height: '400px',
          },
        ],
        steps: [],
        transition: 'fade',
        speakerNotes: 'Explain force vectors',
      },
    ],
  };

  it('should convert slideshow to reveal.js markup', () => {
    const html = convertToRevealMarkup(mockSlideshow);

    expect(html).toContain('<section');
    expect(html).toContain('<h1>Hello World</h1>');
    expect(html).toContain('<p>This is a test slide.</p>');
  });

  it('should include transition attribute', () => {
    const html = convertToRevealMarkup(mockSlideshow);

    expect(html).toContain('data-transition="slide"');
    expect(html).toContain('data-transition="fade"');
  });

  it('should create animation placeholder with data attributes', () => {
    const html = convertToRevealMarkup(mockSlideshow);

    expect(html).toContain('data-animation-id');
    expect(html).toContain('data-component="ForceVector"');
    expect(html).toContain('data-params=');
  });

  it('should include speaker notes', () => {
    const html = convertToRevealMarkup(mockSlideshow);

    expect(html).toContain('<aside class="notes">Explain force vectors</aside>');
  });
});
```

**Step 2: 运行测试确认失败**

```bash
cd apps/web && pnpm test src/lib/__tests__/reveal-converter.test.ts
```

Expected: FAIL - module not found

**Step 3: 实现转换器**

```typescript
// apps/web/src/lib/reveal-converter.ts
import type { Slideshow, SlideElement } from '@lumio/shared';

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
    ? `<aside class="notes">${slide.speakerNotes}</aside>`
    : '';

  const transitionAttr = slide.transition
    ? `data-transition="${slide.transition}"`
    : '';

  const backgroundAttr = slide.background
    ? `data-background="${slide.background}"`
    : '';

  return `
<section ${transitionAttr} ${backgroundAttr}>
  ${elementsMarkup}
  ${notesMarkup}
</section>`.trim();
}

function convertElementToMarkup(element: SlideElement): string {
  switch (element.type) {
    case 'heading':
      return `<h${element.level}>${escapeHtml(element.content)}</h${element.level}>`;

    case 'text':
      return `<p>${escapeHtml(element.content)}</p>`;

    case 'image':
      return `<img src="${element.src}" alt="${escapeHtml(element.alt || '')}" />`;

    case 'animation':
      return `<div
        data-animation-id="${element.id || generateId()}"
        data-component="${element.component}"
        data-params='${JSON.stringify(element.params)}'
        style="width:${element.width || '100%'};height:${element.height || '400px'}"
      ></div>`;

    case 'formula':
      return `<div class="formula" data-latex="${escapeHtml(element.latex || '')}"></div>`;

    case 'code':
      return `<pre><code class="language-${element.language || 'text'}">${escapeHtml(element.code || '')}</code></pre>`;

    default:
      return '';
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function generateId(): string {
  return `anim-${Math.random().toString(36).substring(2, 9)}`;
}
```

**Step 4: 运行测试确认通过**

```bash
cd apps/web && pnpm test src/lib/__tests__/reveal-converter.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/src/lib/reveal-converter.ts apps/web/src/lib/__tests__/reveal-converter.test.ts
git commit -m "feat(web): add JSON to reveal.js markup converter"
```

---

### Task 4: 创建 RevealWrapper 组件

**Files:**
- Create: `apps/web/src/components/presentation/RevealWrapper.tsx`
- Test: `apps/web/src/components/presentation/__tests__/RevealWrapper.test.tsx`

**Step 1: 编写测试用例**

```typescript
// apps/web/src/components/presentation/__tests__/RevealWrapper.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RevealWrapper } from '../RevealWrapper';

// Mock reveal.js
vi.mock('reveal.js', () => ({
  default: vi.fn().mockImplementation(() => ({
    initialize: vi.fn().mockResolvedValue(undefined),
    destroy: vi.fn(),
  })),
}));

describe('RevealWrapper', () => {
  it('should render children inside reveal.js structure', () => {
    render(
      <RevealWrapper>
        <section>Slide 1</section>
        <section>Slide 2</section>
      </RevealWrapper>
    );

    const revealContainer = screen.getByRole('region', { hidden: true });
    expect(revealContainer).toHaveClass('reveal');
  });

  it('should apply custom config', () => {
    const config = { embedded: true, controls: false };

    render(
      <RevealWrapper config={config}>
        <section>Test</section>
      </RevealWrapper>
    );

    // Component should render without errors
    expect(screen.getByRole('region', { hidden: true })).toBeInTheDocument();
  });
});
```

**Step 2: 运行测试确认失败**

```bash
cd apps/web && pnpm test src/components/presentation/__tests__/RevealWrapper.test.tsx
```

Expected: FAIL - module not found

**Step 3: 实现 RevealWrapper 组件**

```typescript
// apps/web/src/components/presentation/RevealWrapper.tsx
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Reveal, { type Config as RevealConfig } from 'reveal.js';
import { defaultRevealConfig } from '@/lib/reveal-config';

// Import reveal.js styles
import 'reveal.js/dist/reveal.css';
import 'reveal.js/dist/theme/black.css';

interface RevealWrapperProps {
  children: ReactNode;
  config?: Partial<RevealConfig>;
  onReady?: (deck: Reveal) => void;
  onSlideChange?: (index: { indexh: number; indexv: number }) => void;
}

export function RevealWrapper({
  children,
  config,
  onReady,
  onSlideChange,
}: RevealWrapperProps) {
  const deckRef = useRef<Reveal | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const deck = new Reveal(containerRef.current, {
      ...defaultRevealConfig,
      ...config,
    });

    deck.initialize().then(() => {
      deckRef.current = deck;
      setIsReady(true);
      onReady?.(deck);

      if (onSlideChange) {
        deck.on('slidechanged', (event) => {
          onSlideChange({
            indexh: event.indexh,
            indexv: event.indexv,
          });
        });
      }
    });

    return () => {
      deck.destroy?.();
      deckRef.current = null;
    };
  }, [config, onReady, onSlideChange]);

  return (
    <div className="reveal" ref={containerRef} role="region" aria-label="Slideshow">
      <div className="slides">{children}</div>
    </div>
  );
}
```

**Step 4: 运行测试确认通过**

```bash
cd apps/web && pnpm test src/components/presentation/__tests__/RevealWrapper.test.tsx
```

Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/src/components/presentation/RevealWrapper.tsx apps/web/src/components/presentation/__tests__/RevealWrapper.test.tsx
git commit -m "feat(web): add RevealWrapper component"
```

---

### Task 5: 创建 AnimationPortals 组件

**Files:**
- Create: `apps/web/src/components/presentation/AnimationPortals.tsx`
- Test: `apps/web/src/components/presentation/__tests__/AnimationPortals.test.tsx`

**Step 1: 编写测试用例**

```typescript
// apps/web/src/components/presentation/__tests__/AnimationPortals.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AnimationPortals } from '../AnimationPortals';

// Mock animation registry
vi.mock('@lumio/animations', () => ({
  animationRegistry: {
    ForceVector: vi.fn(() => <div data-testid="force-vector">Force Vector Component</div>),
    Molecule3D: vi.fn(() => <div data-testid="molecule-3d">Molecule 3D Component</div>),
  },
}));

describe('AnimationPortals', () => {
  it('should render nothing when no animation placeholders exist', () => {
    const { container } = render(<AnimationPortals />);
    expect(container.innerHTML).toBe('');
  });

  it('should render animation components into placeholders', async () => {
    // Create a mock placeholder in the DOM
    const placeholder = document.createElement('div');
    placeholder.setAttribute('data-animation-id', 'test-1');
    placeholder.setAttribute('data-component', 'ForceVector');
    placeholder.setAttribute('data-params', '{"force":100}');
    document.body.appendChild(placeholder);

    render(<AnimationPortals />);

    // Portal should render the component
    expect(placeholder.innerHTML).not.toBe('');
  });
});
```

**Step 2: 运行测试确认失败**

```bash
cd apps/web && pnpm test src/components/presentation/__tests__/AnimationPortals.test.tsx
```

Expected: FAIL - module not found

**Step 3: 实现 AnimationPortals 组件**

```typescript
// apps/web/src/components/presentation/AnimationPortals.tsx
'use client';

import { useEffect, useState, createPortal } from 'react';
import { animationRegistry } from '@lumio/animations';

interface AnimationContainer {
  id: string;
  component: string;
  params: Record<string, unknown>;
  container: HTMLElement;
}

export function AnimationPortals() {
  const [containers, setContainers] = useState<AnimationContainer[]>([]);

  useEffect(() => {
    const placeholders = document.querySelectorAll('[data-animation-id]');

    const newContainers = Array.from(placeholders).map((el) => ({
      id: el.getAttribute('data-animation-id') || '',
      component: el.getAttribute('data-component') || '',
      params: safeParseJson(el.getAttribute('data-params') || '{}'),
      container: el as HTMLElement,
    }));

    setContainers(newContainers);
  }, []);

  return (
    <>
      {containers.map(({ id, component, params, container }) => {
        const AnimationComponent = animationRegistry[component];

        if (!AnimationComponent) {
          console.warn(`Animation component "${component}" not found in registry`);
          return null;
        }

        return createPortal(
          <AnimationComponent key={id} {...params} />,
          container,
          id
        );
      })}
    </>
  );
}

function safeParseJson(str: string): Record<string, unknown> {
  try {
    return JSON.parse(str);
  } catch {
    return {};
  }
}
```

**Step 4: 运行测试确认通过**

```bash
cd apps/web && pnpm test src/components/presentation/__tests__/AnimationPortals.test.tsx
```

Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/src/components/presentation/AnimationPortals.tsx apps/web/src/components/presentation/__tests__/AnimationPortals.test.tsx
git commit -m "feat(web): add AnimationPortals for React Portal rendering"
```

---

### Task 6: 创建新的 PresentationView 组件

**Files:**
- Create: `apps/web/src/components/presentation/PresentationView.tsx`
- Test: `apps/web/src/components/presentation/__tests__/PresentationView.test.tsx`

**Step 1: 编写测试用例**

```typescript
// apps/web/src/components/presentation/__tests__/PresentationView.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PresentationView } from '../PresentationView';
import type { Slideshow } from '@lumio/shared';

vi.mock('../RevealWrapper');
vi.mock('../AnimationPortals');

const mockSlideshow: Slideshow = {
  id: 'test-id',
  version: 1,
  meta: {
    title: 'Test',
    subject: 'physics',
    grade: 'senior_1',
    theme: 'dark',
    createdAt: '2026-03-03T00:00:00Z',
    updatedAt: '2026-03-03T00:00:00Z',
  },
  slides: [
    {
      id: 'slide-1',
      layout: 'default',
      elements: [{ type: 'heading', level: 1, content: 'Test Slide' }],
      steps: [],
      transition: 'slide',
    },
  ],
};

describe('PresentationView', () => {
  it('should render slideshow with reveal.js', () => {
    render(<PresentationView slideshow={mockSlideshow} />);

    expect(screen.getByText('Test Slide')).toBeInTheDocument();
  });

  it('should apply embedded mode when specified', () => {
    const { container } = render(
      <PresentationView slideshow={mockSlideshow} embedded />
    );

    expect(container.firstChild).toBeInTheDocument();
  });
});
```

**Step 2: 运行测试确认失败**

```bash
cd apps/web && pnpm test src/components/presentation/__tests__/PresentationView.test.tsx
```

Expected: FAIL - module not found

**Step 3: 实现 PresentationView 组件**

```typescript
// apps/web/src/components/presentation/PresentationView.tsx
'use client';

import { useMemo } from 'react';
import type { Slideshow } from '@lumio/shared';
import { convertToRevealMarkup } from '@/lib/reveal-converter';
import { RevealWrapper } from './RevealWrapper';
import { AnimationPortals } from './AnimationPortals';
import { presentationRevealConfig, embeddedRevealConfig } from '@/lib/reveal-config';

interface PresentationViewProps {
  slideshow: Slideshow;
  embedded?: boolean;
  onSlideChange?: (index: number) => void;
}

export function PresentationView({
  slideshow,
  embedded = false,
  onSlideChange,
}: PresentationViewProps) {
  const config = embedded ? embeddedRevealConfig : presentationRevealConfig;

  const slidesMarkup = useMemo(
    () => convertToRevealMarkup(slideshow),
    [slideshow]
  );

  return (
    <>
      <RevealWrapper
        config={config}
        onSlideChange={(e) => onSlideChange?.(e.indexh)}
      >
        <div dangerouslySetInnerHTML={{ __html: slidesMarkup }} />
      </RevealWrapper>
      <AnimationPortals />
    </>
  );
}
```

**Step 4: 运行测试确认通过**

```bash
cd apps/web && pnpm test src/components/presentation/__tests__/PresentationView.test.tsx
```

Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/src/components/presentation/PresentationView.tsx apps/web/src/components/presentation/__tests__/PresentationView.test.tsx
git commit -m "feat(web): add PresentationView component with reveal.js"
```

---

## Phase 2: 核心功能迁移

### Task 7: 更新分享页面 /s/[shortId]

**Files:**
- Modify: `apps/web/src/app/s/[shortId]/page.tsx`

**Step 1: 读取现有文件**

```bash
cat apps/web/src/app/s/[shortId]/page.tsx
```

**Step 2: 更新为使用 PresentationView**

```typescript
// apps/web/src/app/s/[shortId]/page.tsx
import { notFound } from 'next/navigation';
import { PresentationView } from '@/components/presentation/PresentationView';
import { api } from '@/lib/api';
import type { Slideshow } from '@lumio/shared';

interface SharePageProps {
  params: Promise<{ shortId: string }>;
}

export default async function SharePage({ params }: SharePageProps) {
  const { shortId } = await params;

  let slideshow: Slideshow;
  try {
    slideshow = await api.getSharedSlideshow(shortId);
  } catch (error) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-black">
      <PresentationView slideshow={slideshow} />
    </main>
  );
}
```

**Step 3: 验证页面能正常编译**

```bash
cd apps/web && pnpm build
```

Expected: Build succeeds

**Step 4: Commit**

```bash
git add apps/web/src/app/s/[shortId]/page.tsx
git commit -m "feat(web): update share page to use reveal.js PresentationView"
```

---

### Task 8: 更新演示页面 /present/[id]

**Files:**
- Modify: `apps/web/src/app/present/[id]/page.tsx`

**Step 1: 读取现有文件**

```bash
cat apps/web/src/app/present/[id]/page.tsx
```

**Step 2: 更新为使用 PresentationView**

```typescript
// apps/web/src/app/present/[id]/page.tsx
import { notFound } from 'next/navigation';
import { PresentationView } from '@/components/presentation/PresentationView';
import { api } from '@/lib/api';
import type { Slideshow } from '@lumio/shared';

interface PresentPageProps {
  params: Promise<{ id: string }>;
}

export default async function PresentPage({ params }: PresentPageProps) {
  const { id } = await params;

  let slideshow: Slideshow;
  try {
    slideshow = await api.getSlideshow(id);
  } catch (error) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-black">
      <PresentationView slideshow={slideshow} />
    </main>
  );
}
```

**Step 3: 验证页面能正常编译**

```bash
cd apps/web && pnpm build
```

Expected: Build succeeds

**Step 4: Commit**

```bash
git add apps/web/src/app/present/[id]/page.tsx
git commit -m "feat(web): update present page to use reveal.js PresentationView"
```

---

### Task 9: 验证所有动画组件兼容性

**Files:**
- Create: `apps/web/src/components/presentation/__tests__/animation-compatibility.test.tsx`

**Step 1: 创建兼容性测试**

```typescript
// apps/web/src/components/presentation/__tests__/animation-compatibility.test.tsx
import { describe, it, expect } from 'vitest';
import { animationRegistry } from '@lumio/animations';

const EXPECTED_COMPONENTS = [
  // Physics
  'ForceVector',
  'Projectile',
  'SimpleHarmonic',
  'ElectricField',
  'WaveForm',
  // Math
  'FunctionGraph',
  'GeometryTransform',
  'VectorOperation',
  'DerivativeTangent',
  'ProbabilityDist',
  // Chemistry
  'Molecule3D',
  'ChemReaction',
  'PeriodicTrend',
  'Electrolysis',
  'MolecularStructure',
];

describe('Animation Components Compatibility', () => {
  it('should have all 15 expected components registered', () => {
    const registered = Object.keys(animationRegistry);
    expect(registered.length).toBeGreaterThanOrEqual(15);
  });

  it.each(EXPECTED_COMPONENTS)('should have %s component registered', (name) => {
    expect(animationRegistry[name]).toBeDefined();
    expect(typeof animationRegistry[name]).toBe('function');
  });
});
```

**Step 2: 运行兼容性测试**

```bash
cd apps/web && pnpm test src/components/presentation/__tests__/animation-compatibility.test.tsx
```

Expected: PASS (all 15 components)

**Step 3: Commit**

```bash
git add apps/web/src/components/presentation/__tests__/animation-compatibility.test.tsx
git commit -m "test(web): add animation components compatibility test"
```

---

### Task 10: 删除 packages/slide-engine

**Files:**
- Delete: `packages/slide-engine/` (整个目录)
- Modify: `pnpm-workspace.yaml`
- Modify: `turbo.json`
- Modify: `package.json` (root)

**Step 1: 确认无其他模块依赖 slide-engine**

```bash
cd /d/workspace/projects/Lumio/.worktrees/stage-1 && grep -r "@lumio/slide-engine" --include="*.ts" --include="*.tsx" --include="*.json" apps/ packages/ | grep -v node_modules
```

Expected: No results (all dependencies removed)

**Step 2: 从 pnpm-workspace.yaml 移除**

```yaml
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

(保持不变，slide-engine 在 packages/* 下会自动被删除)

**Step 3: 删除 slide-engine 目录**

```bash
rm -rf packages/slide-engine
```

**Step 4: 更新 turbo.json (如果有 slide-engine 引用)**

检查并移除任何 slide-engine 相关的依赖配置。

**Step 5: 重新安装依赖**

```bash
pnpm install
```

**Step 6: 验证构建**

```bash
pnpm build
```

Expected: Build succeeds

**Step 7: Commit**

```bash
git add -A
git commit -m "refactor: remove slide-engine package, replaced by reveal.js"
```

---

## Phase 3: 编辑器适配

### Task 11: 创建 RevealPreview 组件（编辑器预览）

**Files:**
- Create: `apps/web/src/components/editor/RevealPreview.tsx`
- Test: `apps/web/src/components/editor/__tests__/RevealPreview.test.tsx`

**Step 1: 编写测试用例**

```typescript
// apps/web/src/components/editor/__tests__/RevealPreview.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RevealPreview } from '../RevealPreview';

vi.mock('@/components/presentation/PresentationView');

describe('RevealPreview', () => {
  const mockSlideshow = {
    id: 'test',
    version: 1,
    meta: {
      title: 'Test',
      subject: 'physics' as const,
      grade: 'senior_1' as const,
      theme: 'dark' as const,
      createdAt: '2026-03-03T00:00:00Z',
      updatedAt: '2026-03-03T00:00:00Z',
    },
    slides: [],
  };

  it('should render preview with current slide highlighted', () => {
    render(
      <RevealPreview
        slideshow={mockSlideshow}
        currentSlideIndex={0}
        onSlideClick={() => {}}
      />
    );

    expect(screen.getByRole('region')).toBeInTheDocument();
  });
});
```

**Step 2: 实现 RevealPreview 组件**

```typescript
// apps/web/src/components/editor/RevealPreview.tsx
'use client';

import { useCallback } from 'react';
import type { Slideshow } from '@lumio/shared';
import { PresentationView } from '@/components/presentation/PresentationView';

interface RevealPreviewProps {
  slideshow: Slideshow;
  currentSlideIndex: number;
  onSlideClick?: (index: number) => void;
}

export function RevealPreview({
  slideshow,
  currentSlideIndex,
  onSlideClick,
}: RevealPreviewProps) {
  const handleSlideChange = useCallback(
    (index: number) => {
      onSlideClick?.(index);
    },
    [onSlideClick]
  );

  return (
    <div className="h-full w-full bg-gray-900 rounded-lg overflow-hidden" role="region">
      <PresentationView
        slideshow={slideshow}
        embedded
        onSlideChange={handleSlideChange}
      />
    </div>
  );
}
```

**Step 3: 运行测试**

```bash
cd apps/web && pnpm test src/components/editor/__tests__/RevealPreview.test.tsx
```

Expected: PASS

**Step 4: Commit**

```bash
git add apps/web/src/components/editor/RevealPreview.tsx apps/web/src/components/editor/__tests__/RevealPreview.test.tsx
git commit -m "feat(web): add RevealPreview component for editor"
```

---

### Task 12: 更新 EditorLayout 使用 RevealPreview

**Files:**
- Modify: `apps/web/src/components/editor/EditorLayout.tsx`

**Step 1: 读取现有 EditorLayout**

```bash
cat apps/web/src/components/editor/EditorLayout.tsx
```

**Step 2: 替换预览组件**

将现有的 Konva/SlideEngine 预览替换为 RevealPreview：

```typescript
// 在文件顶部添加导入
import { RevealPreview } from './RevealPreview';

// 在组件内部，替换预览区域
// 原: <SlideCanvas ... />
// 新:
<RevealPreview
  slideshow={slideshow}
  currentSlideIndex={currentSlideIndex}
  onSlideClick={setCurrentSlideIndex}
/>
```

**Step 3: 验证编辑器页面能正常加载**

```bash
cd apps/web && pnpm dev
# 访问 http://localhost:3000/dashboard/editor/[id]
```

**Step 4: Commit**

```bash
git add apps/web/src/components/editor/EditorLayout.tsx
git commit -m "refactor(web): replace editor preview with RevealPreview"
```

---

### Task 13: 实现编辑 → 预览同步

**Files:**
- Modify: `apps/web/src/stores/editorStore.ts`

**Step 1: 添加防抖同步逻辑**

```typescript
// apps/web/src/stores/editorStore.ts
import { create } from 'zustand';
import { debounce } from 'lodash-es';
import type { Slideshow, SlideElement } from '@lumio/shared';

interface EditorState {
  slideshow: Slideshow | null;
  currentSlideIndex: number;
  selectedElementId: string | null;
  isDirty: boolean;
  lastSaved: Date | null;

  // Actions
  setSlideshow: (slideshow: Slideshow) => void;
  setCurrentSlideIndex: (index: number) => void;
  selectElement: (elementId: string | null) => void;

  // Element updates with debounced preview sync
  updateElement: (elementId: string, updates: Partial<SlideElement>) => void;
  updateAnimationParams: (elementId: string, params: Record<string, unknown>) => void;

  // Save
  save: () => Promise<void>;
}

// Debounced update helper
const debouncedUpdate = debounce(
  (slideshow: Slideshow, callback: (s: Slideshow) => void) => {
    callback(slideshow);
  },
  300
);

export const useEditorStore = create<EditorState>((set, get) => ({
  slideshow: null,
  currentSlideIndex: 0,
  selectedElementId: null,
  isDirty: false,
  lastSaved: null,

  setSlideshow: (slideshow) => set({ slideshow, isDirty: false }),

  setCurrentSlideIndex: (index) => set({ currentSlideIndex: index }),

  selectElement: (elementId) => set({ selectedElementId: elementId }),

  updateElement: (elementId, updates) => {
    const { slideshow } = get();
    if (!slideshow) return;

    const updatedSlides = slideshow.slides.map((slide, slideIdx) => {
      if (slideIdx !== get().currentSlideIndex) return slide;

      return {
        ...slide,
        elements: slide.elements.map((el) =>
          el.id === elementId ? { ...el, ...updates } : el
        ),
      };
    });

    const updated = { ...slideshow, slides: updatedSlides };

    // Debounced preview update
    debouncedUpdate(updated, (s) => set({ slideshow: s, isDirty: true }));
  },

  updateAnimationParams: (elementId, params) => {
    const { slideshow, currentSlideIndex } = get();
    if (!slideshow) return;

    const updatedSlides = slideshow.slides.map((slide, idx) => {
      if (idx !== currentSlideIndex) return slide;

      return {
        ...slide,
        elements: slide.elements.map((el) => {
          if (el.type === 'animation' && el.id === elementId) {
            return { ...el, params: { ...el.params, ...params } };
          }
          return el;
        }),
      };
    });

    const updated = { ...slideshow, slides: updatedSlides };
    debouncedUpdate(updated, (s) => set({ slideshow: s, isDirty: true }));
  },

  save: async () => {
    const { slideshow } = get();
    if (!slideshow) return;

    // API call to save
    await fetch(`/api/slideshows/${slideshow.id}`, {
      method: 'PUT',
      body: JSON.stringify(slideshow),
    });

    set({ isDirty: false, lastSaved: new Date() });
  },
}));
```

**Step 2: Commit**

```bash
git add apps/web/src/stores/editorStore.ts
git commit -m "feat(web): add debounced preview sync in editor store"
```

---

## Phase 4: 离线导出

### Task 14: 创建导出模块基础结构

**Files:**
- Create: `apps/web/src/lib/exporter/index.ts`
- Create: `apps/web/src/lib/exporter/types.ts`

**Step 1: 定义导出类型**

```typescript
// apps/web/src/lib/exporter/types.ts
export interface ExportOptions {
  format: 'html' | 'pdf';
  includeAnimations: boolean;
  imageQuality: 'high' | 'medium' | 'low';
  offlineMode: 'full' | 'cdn';
}

export interface ExportResult {
  blob: Blob;
  filename: string;
  size: number;
}
```

**Step 2: 创建导出入口**

```typescript
// apps/web/src/lib/exporter/index.ts
import type { Slideshow } from '@lumio/shared';
import type { ExportOptions, ExportResult } from './types';
import { generateHtml } from './html-generator';

export async function exportSlideshow(
  slideshow: Slideshow,
  options: ExportOptions
): Promise<ExportResult> {
  if (options.format === 'html') {
    return exportAsHtml(slideshow, options);
  }

  throw new Error(`Unsupported format: ${options.format}`);
}

async function exportAsHtml(
  slideshow: Slideshow,
  options: ExportOptions
): Promise<ExportResult> {
  const html = await generateHtml(slideshow, options);

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const filename = `${slideshow.meta.title.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_')}_${formatDate(new Date())}.html`;

  return {
    blob,
    filename,
    size: blob.size,
  };
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0].replace(/-/g, '');
}
```

**Step 3: Commit**

```bash
git add apps/web/src/lib/exporter/index.ts apps/web/src/lib/exporter/types.ts
git commit -m "feat(web): add exporter module structure"
```

---

### Task 15: 实现 HTML 生成器

**Files:**
- Create: `apps/web/src/lib/exporter/html-generator.ts`
- Create: `apps/web/src/lib/exporter/asset-inliner.ts`
- Test: `apps/web/src/lib/exporter/__tests__/html-generator.test.ts`

**Step 1: 实现 asset-inliner**

```typescript
// apps/web/src/lib/exporter/asset-inliner.ts
export async function inlineImageAsBase64(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    const blob = await response.blob();

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    // Return original URL if inlining fails
    return url;
  }
}

export async function inlineImages(
  urls: string[]
): Promise<Map<string, string>> {
  const results = new Map<string, string>();

  await Promise.all(
    urls.map(async (url) => {
      const base64 = await inlineImageAsBase64(url);
      results.set(url, base64);
    })
  );

  return results;
}
```

**Step 2: 实现 html-generator**

```typescript
// apps/web/src/lib/exporter/html-generator.ts
import type { Slideshow } from '@lumio/shared';
import type { ExportOptions } from './types';
import { convertToRevealMarkup } from '../reveal-converter';
import { inlineImages } from './asset-inliner';

export async function generateHtml(
  slideshow: Slideshow,
  options: ExportOptions
): Promise<string> {
  // Collect image URLs from slideshow
  const imageUrls = collectImageUrls(slideshow);

  // Inline images if needed
  let imageMap = new Map<string, string>();
  if (options.imageQuality !== 'high') {
    imageMap = await inlineImages(Array.from(imageUrls));
  }

  // Generate reveal.js markup
  const slidesMarkup = convertToRevealMarkup(slideshow);

  // Replace image URLs with base64
  let processedMarkup = slidesMarkup;
  imageMap.forEach((base64, url) => {
    processedMarkup = processedMarkup.replace(new RegExp(url, 'g'), base64);
  });

  // Generate full HTML
  return wrapInHtmlTemplate(slideshow, processedMarkup, options);
}

function collectImageUrls(slideshow: Slideshow): Set<string> {
  const urls = new Set<string>();

  slideshow.slides.forEach((slide) => {
    slide.elements.forEach((el) => {
      if (el.type === 'image' && el.src) {
        urls.add(el.src);
      }
    });
    if (slide.background && slide.background.startsWith('http')) {
      urls.add(slide.background);
    }
  });

  return urls;
}

function wrapInHtmlTemplate(
  slideshow: Slideshow,
  slidesMarkup: string,
  options: ExportOptions
): string {
  const reactCdn = options.offlineMode === 'cdn'
    ? '<script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>\n' +
      '<script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>'
    : '<script>/* React inline bundle placeholder */</script>';

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(slideshow.meta.title)}</title>
  <style>
    /* Reveal.js CSS */
    ${getRevealCss()}
  </style>
  <style>
    /* Theme CSS */
    ${getThemeCss(slideshow.meta.theme)}
  </style>
</head>
<body>
  <div class="reveal">
    <div class="slides">
      ${slidesMarkup}
    </div>
  </div>

  ${reactCdn}
  <script>
    /* Reveal.js */
    ${getRevealJs()}

    /* Animation components */
    ${options.includeAnimations ? getAnimationBundle() : ''}

    /* Initialize */
    Reveal.initialize({
      hash: true,
      controls: true,
      progress: true,
      center: true,
      transition: 'slide',
    });

    /* Initialize animation portals */
    if (typeof initAnimationPortals === 'function') {
      initAnimationPortals();
    }
  </script>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return str.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  }[c] || c));
}

function getRevealCss(): string {
  // Return minified reveal.css content or CDN link
  return '/* reveal.css content */';
}

function getThemeCss(theme: string): string {
  // Return theme-specific CSS
  return '/* theme css */';
}

function getRevealJs(): string {
  // Return minified reveal.js content
  return '/* reveal.js content */';
}

function getAnimationBundle(): string {
  // Return bundled animation components
  return '/* animation components bundle */';
}
```

**Step 3: 编写测试**

```typescript
// apps/web/src/lib/exporter/__tests__/html-generator.test.ts
import { describe, it, expect } from 'vitest';
import { generateHtml } from '../html-generator';
import type { Slideshow } from '@lumio/shared';

describe('generateHtml', () => {
  const mockSlideshow: Slideshow = {
    id: 'test',
    version: 1,
    meta: {
      title: 'Test Slideshow',
      subject: 'physics',
      grade: 'senior_1',
      theme: 'dark',
      createdAt: '2026-03-03T00:00:00Z',
      updatedAt: '2026-03-03T00:00:00Z',
    },
    slides: [
      {
        id: 'slide-1',
        layout: 'default',
        elements: [{ type: 'heading', level: 1, content: 'Hello' }],
        steps: [],
        transition: 'slide',
      },
    ],
  };

  it('should generate valid HTML document', async () => {
    const html = await generateHtml(mockSlideshow, {
      format: 'html',
      includeAnimations: false,
      imageQuality: 'high',
      offlineMode: 'cdn',
    });

    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('<title>Test Slideshow</title>');
    expect(html).toContain('<h1>Hello</h1>');
  });

  it('should include reveal.js initialization', async () => {
    const html = await generateHtml(mockSlideshow, {
      format: 'html',
      includeAnimations: false,
      imageQuality: 'high',
      offlineMode: 'cdn',
    });

    expect(html).toContain('Reveal.initialize');
  });
});
```

**Step 4: 运行测试**

```bash
cd apps/web && pnpm test src/lib/exporter/__tests__/html-generator.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/src/lib/exporter/
git commit -m "feat(web): add HTML exporter with asset inlining"
```

---

### Task 16: 添加导出下载功能

**Files:**
- Create: `apps/web/src/lib/exporter/download.ts`
- Create: `apps/web/src/hooks/useExportSlideshow.ts`

**Step 1: 创建下载工具**

```typescript
// apps/web/src/lib/exporter/download.ts
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
```

**Step 2: 创建导出 Hook**

```typescript
// apps/web/src/hooks/useExportSlideshow.ts
import { useState, useCallback } from 'react';
import type { Slideshow } from '@lumio/shared';
import { exportSlideshow } from '@/lib/exporter';
import { downloadBlob } from '@/lib/exporter/download';
import type { ExportOptions } from '@/lib/exporter/types';

interface UseExportSlideshowResult {
  export: (slideshow: Slideshow, options?: Partial<ExportOptions>) => Promise<void>;
  isExporting: boolean;
  error: Error | null;
}

const defaultOptions: ExportOptions = {
  format: 'html',
  includeAnimations: true,
  imageQuality: 'medium',
  offlineMode: 'cdn',
};

export function useExportSlideshow(): UseExportSlideshowResult {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const export = useCallback(
    async (slideshow: Slideshow, options?: Partial<ExportOptions>) => {
      setIsExporting(true);
      setError(null);

      try {
        const mergedOptions = { ...defaultOptions, ...options };
        const result = await exportSlideshow(slideshow, mergedOptions);
        downloadBlob(result.blob, result.filename);
      } catch (e) {
        setError(e instanceof Error ? e : new Error('Export failed'));
      } finally {
        setIsExporting(false);
      }
    },
    []
  );

  return { export, isExporting, error };
}
```

**Step 3: Commit**

```bash
git add apps/web/src/lib/exporter/download.ts apps/web/src/hooks/useExportSlideshow.ts
git commit -m "feat(web): add export download functionality"
```

---

### Task 17: 在编辑器中添加导出按钮

**Files:**
- Modify: `apps/web/src/components/editor/EditorLayout.tsx`

**Step 1: 添加导出按钮**

```typescript
// 在 EditorLayout.tsx 中添加
import { useExportSlideshow } from '@/hooks/useExportSlideshow';

// 在组件内部
const { export: handleExport, isExporting } = useExportSlideshow();

// 在工具栏添加按钮
<Button
  onClick={() => slideshow && handleExport(slideshow)}
  disabled={isExporting || !slideshow}
>
  {isExporting ? '导出中...' : '导出 HTML'}
</Button>
```

**Step 2: 测试导出功能**

```bash
cd apps/web && pnpm dev
# 在编辑器中点击导出按钮，验证文件下载
```

**Step 3: Commit**

```bash
git add apps/web/src/components/editor/EditorLayout.tsx
git commit -m "feat(web): add export button to editor toolbar"
```

---

## Phase 5: 清理与优化

### Task 18: 删除废弃代码

**Files:**
- Delete: `apps/web/src/components/editor/SlideCanvas.tsx` (如果存在)
- Delete: 任何其他 slide-engine 相关引用

**Step 1: 查找废弃代码**

```bash
grep -r "slide-engine\|SlideEngine\|SlideCanvas" apps/web/src --include="*.ts" --include="*.tsx"
```

**Step 2: 删除未使用的导入和文件**

**Step 3: Commit**

```bash
git add -A
git commit -m "chore: remove deprecated slide-engine references"
```

---

### Task 19: 运行完整测试套件

**Step 1: 运行所有测试**

```bash
pnpm test
```

Expected: All tests pass

**Step 2: 运行构建**

```bash
pnpm build
```

Expected: Build succeeds

---

### Task 20: 更新文档

**Files:**
- Update: `README.md`
- Update: `CLAUDE.md` (如果存在)

**Step 1: 更新架构说明**

在 README 或文档中更新架构说明，反映 reveal.js 集成。

**Step 2: Commit**

```bash
git add README.md CLAUDE.md
git commit -m "docs: update architecture docs for reveal.js integration"
```

---

## 完成检查清单

- [ ] reveal.js 依赖安装成功
- [ ] RevealWrapper 组件可用
- [ ] JSON → HTML 转换器工作正常
- [ ] AnimationPortals 能渲染所有 15 个动画组件
- [ ] 分享页面 /s/[shortId] 正常工作
- [ ] 演示页面 /present/[id] 正常工作
- [ ] 编辑器预览正常工作
- [ ] 离线导出生成有效 HTML 文件
- [ ] 所有测试通过
- [ ] packages/slide-engine 已删除
- [ ] 文档已更新
