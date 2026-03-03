# Lumio reveal.js 集成设计

> 将现有 slide-engine 替换为 reveal.js，保留动画组件，支持在线展示 + 离线导出

## 1. 背景与动机

### 当前问题
- 自研 slide-engine 存在较多 bug
- 维护成本高，功能不如成熟框架完善

### 解决方案
采用 reveal.js 作为幻灯片渲染引擎，保留现有 15 个学科动画组件，通过 React Portal 方式嵌入。

## 2. 整体架构

```
┌─────────────────────────────────────────────────────────────────┐
│                        Lumio v2 架构                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐    │
│  │   用户输入   │ ──→ │   AI 生成    │ ──→ │  JSON Schema │    │
│  │  (主题/参数) │     │  (Claude)    │     │   (存储层)   │    │
│  └──────────────┘     └──────────────┘     └──────────────┘    │
│                                                    │            │
│                                                    ▼            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    Supabase                               │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────────────┐  │  │
│  │  │  Auth      │  │  Storage   │  │  PostgreSQL        │  │  │
│  │  │  (用户认证) │  │ (图片/资源) │  │ (slideshow JSON)   │  │  │
│  │  └────────────┘  └────────────┘  └────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                    │            │
│                                                    ▼            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                 渲染层 (apps/web)                         │  │
│  │                                                           │  │
│  │   ┌─────────────────┐      ┌─────────────────────────┐   │  │
│  │   │   reveal.js     │      │   React 动画组件        │   │  │
│  │   │   幻灯片框架     │◄────►│   (packages/animations) │   │  │
│  │   │   - 导航        │      │   - ForceVector         │   │  │
│  │   │   - 过渡动画    │      │   - Molecule3D          │   │  │
│  │   │   - 演讲者模式  │      │   - FunctionGraph...    │   │  │
│  │   │   - 全屏/快捷键 │      │   (通过 Portal 嵌入)    │   │  │
│  │   └─────────────────┘      └─────────────────────────┘   │  │
│  │                                                           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                    │            │
│                                                    ▼            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    导出层                                 │  │
│  │   ┌─────────────────┐      ┌─────────────────────────┐   │  │
│  │   │   在线展示      │      │   离线导出              │   │  │
│  │   │  /s/[shortId]   │      │   单 HTML 文件          │   │  │
│  │   └─────────────────┘      └─────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 核心变化

| 模块 | 原架构 | 新架构 |
|------|--------|--------|
| 幻灯片渲染 | slide-engine (React) | reveal.js |
| 动画组件 | 嵌入 slide-engine | 通过 Portal 嵌入 reveal.js |
| 数据格式 | JSON Schema (不变) | JSON Schema (不变) |
| 新增 | - | JSON → reveal.js HTML 转换器 |

## 3. 数据流与存储

### JSON Schema 调整

```typescript
// packages/shared/src/schemas/slideshow.ts

interface SlideshowMeta {
  title: string;
  subject: Subject;
  grade: Grade;
  theme: 'dark' | 'light' | 'custom';
  createdAt: string;
  updatedAt: string;
}

interface Slide {
  id: string;
  // reveal.js 原生支持
  transition?: 'slide' | 'fade' | 'zoom' | 'none';
  background?: string;           // 颜色或图片 URL
  autoAnimate?: boolean;         // reveal.js 自动动画

  // 布局（简化为 reveal.js 原生）
  layout: 'default' | 'center' | 'two-column';

  // 元素
  elements: SlideElement[];

  // reveal.js 特性
  speakerNotes?: string;         // 演讲者备注
  fragments?: Fragment[];        // 逐步显示
}

interface AnimationElement {
  type: 'animation';
  component: string;             // 组件名: ForceVector, Molecule3D...
  params: Record<string, unknown>;
  // 新增：容器尺寸
  width?: string;                // 如 '100%', '500px'
  height?: string;               // 如 '400px', '50vh'
}

interface Fragment {
  elementIndex: number;          // 哪个元素
  animation: 'fade-in' | 'slide-up' | 'highlight';
}
```

### Supabase 存储结构

```sql
-- slideshows 表（已有，微调）
CREATE TABLE slideshows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,  -- 关联 Supabase Auth
  title TEXT NOT NULL,
  content JSONB NOT NULL, -- 完整课件 JSON
  thumbnail_url TEXT,     -- 预览图
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

## 4. 渲染层设计

### reveal.js + React 集成方案

```
┌─────────────────────────────────────────────────────────────────┐
│                    渲染层架构                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  PresentationView.tsx (React 容器组件)                   │   │
│  │                                                         │   │
│  │  ┌───────────────────────────────────────────────────┐  │   │
│  │  │  <div class="reveal">                             │  │   │
│  │  │    <div class="slides">                           │  │   │
│  │  │      <section>...</section>                       │  │   │
│  │  │      <section>                                    │  │   │
│  │  │        <div data-animation-id="anim-1" />  ← 挂载点│  │   │
│  │  │      </section>                                   │  │   │
│  │  │    </div>                                         │  │   │
│  │  │  </div>                                           │  │   │
│  │  └───────────────────────────────────────────────────┘  │   │
│  │                         │                               │   │
│  │                         ▼                               │   │
│  │  ┌───────────────────────────────────────────────────┐  │   │
│  │  │  AnimationPortals (React Portal 渲染)              │  │   │
│  │  │                                                     │  │   │
│  │  │    [data-animation-id="anim-1"] ──→ <ForceVector />│  │   │
│  │  │    [data-animation-id="anim-2"] ──→ <Molecule3D /> │  │   │
│  │  │    ...                                              │  │   │
│  │  └───────────────────────────────────────────────────┘  │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 核心代码结构

```
apps/web/src/
├── components/
│   ├── presentation/
│   │   ├── PresentationView.tsx    # 主容器
│   │   ├── RevealWrapper.tsx       # reveal.js 初始化
│   │   ├── SlideRenderer.tsx       # JSON → reveal.js HTML
│   │   └── AnimationPortals.tsx    # React Portal 渲染动画
│   └── ...
│
├── lib/
│   ├── reveal-converter.ts         # JSON → reveal.js markup
│   └── reveal-config.ts            # reveal.js 配置
│
packages/animations/
├── src/
│   ├── index.ts                    # 导出所有组件
│   ├── registry.ts                 # 组件注册表
│   ├── physics/
│   │   └── ForceVector/
│   ├── math/
│   │   └── FunctionGraph/
│   └── chemistry/
│       └── Molecule3D/
```

### 关键实现逻辑

**1. JSON → reveal.js HTML 转换器**

```typescript
// lib/reveal-converter.ts
function convertToRevealMarkup(slideshow: Slideshow): string {
  return slideshow.slides.map(slide => {
    const elements = slide.elements.map((el, idx) => {
      switch (el.type) {
        case 'heading':
          return `<h${el.level}>${el.content}</h${el.level}>`;
        case 'text':
          return `<p>${el.content}</p>`;
        case 'animation':
          // 生成占位符，稍后用 Portal 填充
          return `<div data-animation-id="${el.id}"
                      data-component="${el.component}"
                      data-params='${JSON.stringify(el.params)}'
                      style="width:${el.width || '100%'};height:${el.height || '400px'}">
                  </div>`;
        // ... 其他元素类型
      }
    }).join('\n');

    return `
      <section data-transition="${slide.transition || 'slide'}"
               data-background="${slide.background || ''}">
        ${elements}
        ${slide.speakerNotes ? `<aside class="notes">${slide.speakerNotes}</aside>` : ''}
      </section>
    `;
  }).join('\n');
}
```

**2. React Portal 动画渲染**

```typescript
// components/presentation/AnimationPortals.tsx
function AnimationPortals({ slideshow }: { slideshow: Slideshow }) {
  const [containers, setContainers] = useState<AnimationContainer[]>([]);

  useEffect(() => {
    // 查找所有动画占位符
    const placeholders = document.querySelectorAll('[data-animation-id]');
    const containers = Array.from(placeholders).map(el => ({
      id: el.getAttribute('data-animation-id')!,
      component: el.getAttribute('data-component')!,
      params: JSON.parse(el.getAttribute('data-params')!),
      container: el as HTMLElement
    }));
    setContainers(containers);
  }, [slideshow]);

  return (
    <>
      {containers.map(({ id, component, params, container }) => {
        const AnimationComponent = animationRegistry[component];
        if (!AnimationComponent) return null;

        return createPortal(
          <AnimationComponent {...params} />,
          container
        );
      })}
    </>
  );
}
```

**3. reveal.js 初始化**

```typescript
// components/presentation/RevealWrapper.tsx
import Reveal from 'reveal.js';
import 'reveal.js/dist/reveal.css';
import 'reveal.js/dist/theme/black.css'; // 或自定义主题

function RevealWrapper({ children, config }: Props) {
  const deckRef = useRef<Reveal | null>(null);

  useEffect(() => {
    const deck = new Reveal({
      embedded: config.embedded ?? false,
      hash: true,
      respondToHashChanges: true,
      keyboard: true,
      overview: true,
      progress: true,
      slideNumber: true,
      // ... 其他配置
    });

    deck.initialize();
    deckRef.current = deck;

    return () => deck.destroy?.();
  }, []);

  return (
    <div className="reveal" ref={deckRef}>
      <div className="slides">
        {children}
      </div>
    </div>
  );
}
```

## 5. 离线导出设计

### 导出方案

采用 **内联资源 + CDN 混合** 方案：核心 JS/CSS 内联，React 运行时从 CDN 加载

### 导出流程

1. **收集资源**：课件 JSON、用户图片 (base64)、动画组件配置
2. **生成 HTML**：内联 reveal.css、主题 CSS、reveal.js、动画组件 bundle、课件 JSON
3. **下载**：`{title}_{date}.html`

### 预估文件大小

| 内容 | 大小 |
|------|------|
| reveal.js 核心 | ~80KB (minified) |
| React + ReactDOM (CDN) | 0 (外链) |
| React + ReactDOM (内联) | ~130KB |
| 动画组件 bundle | ~200-400KB |
| 主题 CSS | ~20KB |
| 课件 JSON 数据 | ~10-50KB |
| 图片 (3-5张, base64) | ~500KB-2MB |
| **总计 (CDN模式)** | **~1-3MB** |
| **总计 (完全离线)** | **~2-5MB** |

### 导出模块代码结构

```
apps/web/src/
├── lib/
│   └── exporter/
│       ├── index.ts              # 导出入口
│       ├── html-generator.ts     # HTML 模板生成
│       ├── asset-inliner.ts      # 资源内联 (图片→base64)
│       └── bundle-collector.ts   # 收集 JS/CSS bundle
```

## 6. 编辑器适配

### 新编辑器布局

```
┌─────────────────────────────────────────────────────────────────┐
│  Lumio 编辑器                                            [预览] │
├────────────┬──────────────────────────────────┬────────────────┤
│            │                                  │                │
│  页面列表   │         预览画布                 │   属性面板     │
│            │                                  │                │
│  ┌──────┐  │  ┌────────────────────────────┐  │  ┌──────────┐  │
│  │  1   │  │  │                            │  │  │ 幻灯片   │  │
│  │ 封面 │  │  │     reveal.js 实时预览      │  │  │ 设置     │  │
│  └──────┘  │  │                            │  │  ├──────────┤  │
│  ┌──────┐  │  │     可点击元素选中          │  │  │ 元素     │  │
│  │  2   │  │  │     → 右侧显示属性          │  │  │ 属性     │  │
│  │ 目录 │  │  │                            │  │  │          │  │
│  └──────┘  │  └────────────────────────────┘  │  │ 动画参数  │  │
│  ┌──────┐  │                                  │  │          │  │
│  │  3   │  │  [◀ 1/10 ▶]                     │  └──────────┘  │
│  │ 概念 │  │                                  │                │
│  └──────┘  ├──────────────────────────────────┴────────────────┤
│            │  演讲者备注: ...                                    │
│  + 添加    └───────────────────────────────────────────────────┤
└─────────────────────────────────────────────────────────────────┘
```

### 编辑器状态管理

```typescript
interface EditorState {
  slideshow: Slideshow | null;
  currentSlideIndex: number;
  selectedElementId: string | null;
  revealInstance: Reveal | null;
  history: Slideshow[];
  historyIndex: number;
  lastSaved: Date | null;
  isDirty: boolean;
}
```

### 删除的模块

| 模块 | 原位置 | 处理方式 |
|------|--------|---------|
| `packages/slide-engine` | 整个包 | **删除** |
| Konva.js 画布 | apps/web | 可选保留或删除 |

### 保留的模块

| 模块 | 位置 | 说明 |
|------|------|------|
| `packages/shared` | schemas | 保留，微调字段 |
| `packages/animations` | 动画组件 | 全部保留 |
| `apps/server` | 后端 | 保留，API 不变 |
| 编辑器 UI 框架 | apps/web | 保留，替换预览组件 |

## 7. 实施阶段

### Phase 1: 基础集成 (3-5天)
- 安装 reveal.js 依赖
- 创建 RevealWrapper 组件
- 实现 JSON → reveal.js HTML 转换器
- 实现 AnimationPortals (React Portal)
- 验证 1-2 个动画组件能正常嵌入

### Phase 2: 核心功能迁移 (5-7天)
- 创建新 PresentationView 组件
- 适配分享页面 /s/[shortId]
- 适配演示页面 /present/[id]
- 所有 15 个动画组件验证通过
- 删除 packages/slide-engine

### Phase 3: 编辑器适配 (5-7天)
- 创建 RevealPreview 组件替代 Konva 画布
- 实现编辑 → 预览同步机制
- 属性面板适配
- 页面列表拖拽适配
- 自动保存验证

### Phase 4: 导出功能 (3-5天)
- 实现资源内联 (base64)
- 实现离线 HTML 生成器
- 导出下载功能
- 导出文件测试 (双击打开验证)

### Phase 5: 清理与优化 (2-3天)
- 删除废弃代码
- 性能优化
- 文档更新
- 测试覆盖

**总计: 18-27 天**

## 8. 依赖变更

```diff
# apps/web/package.json
+ "reveal.js": "^5.1.0"
- "konva": "^9.x"           # 可选删除
- "react-konva": "^18.x"    # 可选删除

# packages/slide-engine
- 整个包删除
```

## 9. 文件变更清单

### 新增文件
- `apps/web/src/lib/reveal-converter.ts`
- `apps/web/src/lib/reveal-config.ts`
- `apps/web/src/lib/exporter/index.ts`
- `apps/web/src/lib/exporter/html-generator.ts`
- `apps/web/src/lib/exporter/asset-inliner.ts`
- `apps/web/src/components/presentation/RevealWrapper.tsx`
- `apps/web/src/components/presentation/AnimationPortals.tsx`
- `apps/web/src/components/presentation/RevealPreview.tsx`

### 修改文件
- `apps/web/src/components/presentation/PresentationView.tsx`
- `apps/web/src/stores/editorStore.ts`
- `apps/web/src/components/editor/EditorLayout.tsx`
- `packages/shared/src/schemas/slideshow.ts`
- `packages/shared/src/schemas/elements.ts`

### 删除文件
- `packages/slide-engine/` (整个目录)
- `apps/web/src/components/editor/SlideCanvas.tsx` (Konva 画布)

## 10. 风险与缓解

| 风险 | 影响 | 缓解措施 |
|------|------|---------|
| reveal.js 与 React Portal 冲突 | 高 | 充分测试，准备降级方案 |
| 现有课件数据兼容性 | 中 | 编写数据迁移脚本 |
| 动画组件在新架构下表现异常 | 中 | 逐个组件验证 |
| 编辑器体验下降 | 低 | 对比测试，优化同步机制 |
