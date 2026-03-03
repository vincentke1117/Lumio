# Lumio MVP 设计规格

> AI 驱动的 K-12 教学交互课件生成平台

## 概述

Lumio（原名 EduSlide）是一个面向 K-12 教师的 SaaS 平台，让教师不写一行代码即可生成含有交互动画的 HTML 课件，并通过链接随时随地展示。

### 关键决策

| 决策项   | 选择                                               |
| -------- | -------------------------------------------------- |
| MVP 范围 | 蓝图 Phase 1（完整 MVP）                           |
| 团队     | 独立开发者 + Claude Code                           |
| 技术栈   | Next.js 14 + Fastify + PostgreSQL + Redis + BullMQ |
| 项目结构 | Monorepo（pnpm workspaces + Turborepo）            |
| 部署     | 先 Vercel + Railway + Supabase，后迁国内阿里云     |
| 登录     | 先邮箱/手机号 + JWT，后续加微信                    |
| 开发策略 | 自底向上（先引擎/动画，后 AI/编辑器/后端）         |

## 1. 项目结构

```
Lumio/
├── apps/
│   ├── web/                    # Next.js 14 (App Router) 前端
│   │   ├── src/
│   │   │   ├── app/            # App Router 页面
│   │   │   ├── components/     # UI 组件
│   │   │   ├── hooks/          # React hooks
│   │   │   ├── stores/         # Zustand 状态
│   │   │   └── lib/            # 工具函数
│   │   └── package.json
│   └── server/                 # Fastify 后端
│       ├── src/
│       │   ├── routes/         # API 路由
│       │   ├── services/       # 业务逻辑
│       │   ├── plugins/        # Fastify 插件
│       │   └── prisma/         # Prisma schema + migrations
│       └── package.json
├── packages/
│   ├── shared/                 # 共享类型定义 + 课件 JSON Schema
│   │   ├── src/
│   │   │   ├── types/          # TypeScript 类型
│   │   │   ├── schemas/        # Zod schema
│   │   │   └── constants/      # 共享常量
│   │   └── package.json
│   ├── slide-engine/           # 课件渲染引擎
│   │   ├── src/
│   │   │   ├── SlideEngine.tsx
│   │   │   ├── SlideRenderer.tsx
│   │   │   ├── elements/       # 元素渲染器
│   │   │   └── transitions/    # 页面切换动画
│   │   └── package.json
│   └── animations/             # 学科动画组件库
│       ├── src/
│       │   ├── physics/
│       │   ├── math/
│       │   ├── chemistry/
│       │   └── registry.ts
│       └── package.json
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

工具链：pnpm workspaces + Turborepo + TypeScript strict + ESLint + Prettier + husky + lint-staged

## 2. 课件数据结构（共享 Schema）

所有模块围绕此核心数据模型工作，使用 Zod + TypeScript 定义。

```typescript
// 课件元信息
interface SlideshowMeta {
  title: string;
  subject: 'physics' | 'math' | 'chemistry' | 'biology' | 'geography' | 'history';
  grade: 'primary' | 'junior_1' | 'junior_2' | 'junior_3' | 'senior_1' | 'senior_2' | 'senior_3';
  theme: string;
  createdAt: string;
  updatedAt: string;
}

// 元素类型联合
type SlideElement =
  | HeadingElement
  | TextElement
  | ImageElement
  | AnimationElement
  | FormulaElement
  | CodeElement;

// 动画组件元素
interface AnimationElement {
  type: 'animation';
  component: string; // 组件注册名
  renderer: 'r3f' | 'canvas2d' | 'gsap' | 'svg';
  params: Record<string, number | string | boolean>;
  interactive: boolean;
}

// 单页幻灯片
interface Slide {
  id: string;
  layout: 'full' | 'split-left' | 'split-right' | 'two-column' | 'title';
  elements: SlideElement[];
  steps: number[];
  transition: 'slide-left' | 'slide-right' | 'fade' | 'zoom' | 'none';
  speakerNotes?: string;
}

// 完整课件
interface Slideshow {
  id: string;
  meta: SlideshowMeta;
  slides: Slide[];
  version: number;
}
```

关键点：

- Zod 做运行时验证（AI 生成的 JSON 必须通过）
- 动画组件通过 `component` 名字查注册表映射到 React 组件
- `params` 为开放式 Record，每个组件自定义参数 schema
- `steps` 控制逐步展示

## 3. SlideEngine 渲染引擎

~200 行核心代码，将课件 JSON 转化为可交互 React 组件。

架构：

```
SlideEngine (状态管理 + 翻页逻辑)
  └── SlideRenderer (单页渲染)
        ├── HeadingRenderer
        ├── TextRenderer
        ├── ImageRenderer
        ├── AnimationRenderer → 组件注册表查找
        ├── FormulaRenderer (KaTeX)
        └── CodeRenderer (Shiki)
```

技术选型：

- 状态管理：组件内部 useState/useReducer（自包含）
- 页面切换：Framer Motion AnimatePresence
- 布局：CSS Grid
- 动画组件加载：React lazy + Suspense

展示模式：

- 全屏演示：Fullscreen API + 键盘翻页
- 嵌入预览：编辑器中的实时预览
- 分享链接：独立渲染页面

## 4. 动画组件库

MVP 目标：物理/数学/化学各 5 个，共 15 个精品组件。

### 组件规范

1. 参数化 — 通过 params 接收配置
2. 自包含 — 内部管理动画状态
3. 响应式 — 适配不同屏幕
4. 降级方案 — GPU 检测：3D WebGL → 2D Canvas → SVG → 静态图

### MVP 组件清单

| #   | 组件名             | 学科 | 渲染器   | 核心库        | 交互                  |
| --- | ------------------ | ---- | -------- | ------------- | --------------------- |
| 1   | ForceVector        | 物理 | r3f      | R3F + Drei    | 拖动改变力的方向/大小 |
| 2   | Projectile         | 物理 | canvas2d | Canvas API    | 调节初速度/角度       |
| 3   | SimpleHarmonic     | 物理 | svg      | Framer Motion | 调节振幅/频率         |
| 4   | ElectricField      | 物理 | r3f      | R3F           | 拖动电荷位置          |
| 5   | WaveForm           | 物理 | canvas2d | Canvas API    | 调节波长/振幅         |
| 6   | FunctionGraph      | 数学 | svg      | Mafs          | 切换函数类型          |
| 7   | GeometryTransform  | 数学 | svg      | SVG + Framer  | 选择变换类型          |
| 8   | VectorOperation    | 数学 | canvas2d | Canvas API    | 拖动向量端点          |
| 9   | DerivativeTangent  | 数学 | svg      | Mafs          | 沿曲线拖动切点        |
| 10  | ProbabilityDist    | 数学 | svg      | D3.js         | 调节参数              |
| 11  | Molecule3D         | 化学 | r3f      | R3F + 3Dmol   | 旋转/缩放             |
| 12  | ChemReaction       | 化学 | gsap     | GSAP Timeline | 播放/暂停             |
| 13  | PeriodicTrend      | 化学 | svg      | D3.js         | 选择属性              |
| 14  | Electrolysis       | 化学 | canvas2d | Canvas API    | 调节电压              |
| 15  | MolecularStructure | 化学 | svg      | SmilesDrawer  | 输入分子式            |

每个组件文件结构：

```
packages/animations/src/physics/ForceVector/
├── index.tsx          # 组件入口
├── ForceVector.tsx    # 主渲染组件
├── params.ts          # 参数 schema (Zod)
└── fallback.tsx       # 降级渲染
```

## 5. AI 生成管线

Phase 1 采用模板匹配模式（不生成代码，只匹配预制组件）。

流程：

```
用户输入主题 → 选择参数(年级/课时/风格)
  → 后端调用 Claude API (System Prompt 含组件注册表)
  → Claude 返回结构化 JSON
  → Zod 验证 (不通过则重试，最多 2 次)
  → 前端 SlideEngine 渲染预览
  → 用户进入编辑器微调
```

关键实现：

- 组件映射表（传给 Claude）：每个组件的 name/subject/keywords/params/description
- System Prompt：可用组件列表 + 输出 JSON Schema + 每页至少一个动画组件
- BullMQ 异步任务队列：生成请求入队，前端轮询进度
- 语义缓存：相似主题课件复用（embedding 相似度匹配），降低 API 成本

## 6. 可视化编辑器

```
EditorLayout
├── Sidebar（左侧）
│   ├── PageList          # 页面缩略图（dnd-kit 拖拽排序）
│   └── ElementPanel      # 可添加元素面板
├── Canvas（中央）
│   └── SlideCanvas       # Konva.js 画布
├── PropertyPanel（右侧）
│   ├── ElementProps      # 元素属性编辑
│   ├── AnimationParams   # 动画参数调节（滑块/输入框）
│   └── SlideSettings     # 页面设置
└── BottomBar
    └── SpeakerNotes      # Tiptap 富文本
```

状态管理：Zustand slideshowStore + undo/redo + 自动保存

MVP 编辑能力：

- 页面增删排序
- 文字/图片元素编辑
- 动画组件参数调节
- 页面布局/切换动画/背景
- 演讲者备注
- Undo/Redo

技术选型：Konva.js（画布）+ dnd-kit（拖拽）+ Tiptap（富文本）+ shadcn/ui（UI 组件库）

## 7. 后端服务

### API 模块

| 模块    | 接口                                         | 说明                 |
| ------- | -------------------------------------------- | -------------------- |
| 认证    | POST /auth/login, /register, /refresh        | 邮箱/手机号 + JWT    |
| 课件    | GET/POST/PUT/DELETE /api/slideshows/:id      | Prisma → PostgreSQL  |
| AI 生成 | POST /api/generate, GET /api/generate/:jobId | BullMQ 异步          |
| 文件    | POST /api/upload                             | 图片 → Cloudflare R2 |
| 分享    | GET /api/share/:shortId                      | 短链接 → 课件        |

### 数据库模型

- User：用户
- Slideshow：课件（JSON 数据 + 元信息）
- ShareLink：分享链接
- GenerateJob：AI 生成任务记录

## 8. 展示/分享/离线打包

- 在线分享：唯一短链接（lumio.app/s/ABC123），SSR 渲染
- 全屏演示：Fullscreen API + 键盘/触控翻页
- 品牌水印：底部 "Created with Lumio"
- 离线打包：Vite 构建自包含 HTML（JSON + JS + 图片内联），2-8MB，双击可用

## 9. 开发阶段划分

### Stage 1：项目基建 + 共享 Schema

Monorepo 脚手架、TypeScript/ESLint/Prettier 配置、packages/shared Schema 定义

### Stage 2：SlideEngine 渲染引擎

核心渲染器、元素渲染器、翻页管理、切换动画、布局系统、步骤控制

### Stage 3：学科动画组件库（15 个）

组件注册表、物理 5 个、数学 5 个、化学 5 个、GPU 检测降级

### Stage 4：AI 生成管线 + 后端服务

Fastify 搭建、数据库、认证、课件 CRUD、Claude API 集成、BullMQ 队列

### Stage 5：前端应用 + 可视化编辑器

Next.js 搭建、页面路由、AI 生成流程、Konva.js 编辑器、Zustand 状态

### Stage 6：展示/分享/离线 + 部署

分享链接、演示模式、离线打包、Vercel + Railway + Supabase 部署、Sentry 监控

## 10. 部署架构

### 初期（快速上线）

- 前端：Vercel（Next.js）
- 后端：Railway（Fastify）
- 数据库：Supabase（PostgreSQL）
- 缓存：Upstash Redis
- 存储：Cloudflare R2
- 无需备案

### 后续（迁移国内）

- 前端/后端：阿里云 ECS + Docker + Nginx
- 数据库：阿里云 RDS PostgreSQL
- 缓存：阿里云 Redis
- 存储：阿里云 OSS + CDN
- 域名备案 + 微信登录

## 参考

- 产品蓝图：`blueprint.html`
- 蓝图原始项目名：EduSlide → 更名为 Lumio
