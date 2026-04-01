import type { PresentationDocument, SceneDeck } from '@lumio/shared';

export const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? 'admin@lumio.local';
export const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD ?? 'Admin123456';
export const ADMIN_NAME = process.env.NEXT_PUBLIC_ADMIN_NAME ?? 'Lumio Admin';

function nowIso(): string {
  return new Date().toISOString();
}

function createForceExampleDeck(): SceneDeck {
  const timestamp = nowIso();
  return {
    id: 'admin-example-force-lab',
    version: 1,
    meta: {
      title: '示例 · 力的合成实验台',
      subject: 'physics',
      grade: 'senior_1',
      theme: 'night-lab',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    scenes: [
      {
        id: 'force-scene-1',
        kind: 'simulation',
        layout: 'two-column',
        blocks: [
          {
            id: 'force-title',
            type: 'title',
            content: '力的合成：拖动参数观察合力变化',
            style: {},
          },
          {
            id: 'force-intro',
            type: 'paragraph',
            content: '左侧调整两个分力，右侧动画会实时反馈矢量合成结果。',
            style: {},
          },
          {
            id: 'anim-force',
            type: 'animation',
            component: 'ForceVector',
            renderer: 'r3f',
            params: { f1x: 3, f1y: 4, f2x: 2, f2y: -1 },
            interactive: true,
            style: {},
          },
          {
            id: 'ctrl-f1x',
            type: 'control',
            controlType: 'slider',
            label: '分力 F1 的 X 分量',
            valueKey: 'f1x',
            min: -10,
            max: 10,
            step: 1,
            defaultValue: 3,
            style: {},
          },
          {
            id: 'ctrl-f2y',
            type: 'control',
            controlType: 'slider',
            label: '分力 F2 的 Y 分量',
            valueKey: 'f2y',
            min: -10,
            max: 10,
            step: 1,
            defaultValue: -1,
            style: {},
          },
          {
            id: 'force-tip',
            type: 'callout',
            content: '提示：观察绿色合力向量的长度和方向。',
            style: {},
          },
        ],
        timeline: [
          {
            id: 'step-force-highlight',
            label: '突出主动画',
            actions: [{ type: 'highlight', target: 'anim-force' }],
          },
          {
            id: 'step-force-show-tip',
            label: '显示教学提示',
            actions: [{ type: 'show', target: 'force-tip' }],
          },
        ],
        interactions: [
          {
            id: 'rule-force-f1x',
            trigger: { type: 'control-change', source: 'ctrl-f1x', valueKey: 'f1x' },
            effects: [{ type: 'set-animation-state', target: 'anim-force', state: 'f1x', valueFrom: 'f1x' }],
          },
          {
            id: 'rule-force-f2y',
            trigger: { type: 'control-change', source: 'ctrl-f2y', valueKey: 'f2y' },
            effects: [{ type: 'set-animation-state', target: 'anim-force', state: 'f2y', valueFrom: 'f2y' }],
          },
          {
            id: 'rule-force-title-click',
            trigger: { type: 'click', source: 'force-title' },
            effects: [{ type: 'highlight', target: 'anim-force' }],
          },
        ],
        stateDefaults: {
          visible: ['force-title', 'force-intro', 'anim-force', 'ctrl-f1x', 'ctrl-f2y'],
          highlighted: [],
          controls: {
            f1x: 3,
            f2y: -1,
          },
        },
        notes: [{ id: 'force-note-1', content: '先让学生预测合力方向，再拖动滑块验证。' }],
        transition: 'fade',
      },
    ],
  };
}

function createFunctionExampleDeck(): SceneDeck {
  const timestamp = nowIso();
  return {
    id: 'admin-example-function-lab',
    version: 1,
    meta: {
      title: '示例 · 函数图像参数探索',
      subject: 'math',
      grade: 'senior_1',
      theme: 'deep-space',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    scenes: [
      {
        id: 'function-scene-1',
        kind: 'concept',
        layout: 'split-left',
        blocks: [
          {
            id: 'function-title',
            type: 'title',
            content: '函数图像：动态观察定义域变化',
            style: {},
          },
          {
            id: 'function-desc',
            type: 'paragraph',
            content: '通过调节 X 轴范围，观察函数曲线在不同区间的变化。',
            style: {},
          },
          {
            id: 'anim-function',
            type: 'animation',
            component: 'FunctionGraph',
            renderer: 'svg',
            params: {
              expression: 'Math.sin(x)',
              xMin: -6.28,
              xMax: 6.28,
              color: '#4a9eff',
            },
            interactive: true,
            style: {},
          },
          {
            id: 'ctrl-xmax',
            type: 'control',
            controlType: 'slider',
            label: 'X 轴最大值',
            valueKey: 'graphMax',
            min: 3.14,
            max: 12.56,
            step: 0.1,
            defaultValue: 6.28,
            style: {},
          },
          {
            id: 'ctrl-expression',
            type: 'control',
            controlType: 'button',
            label: '切换到高频函数 sin(2x)',
            valueKey: 'expressionSwitch',
            defaultValue: false,
            style: {},
          },
        ],
        timeline: [
          {
            id: 'step-function-focus-graph',
            label: '聚焦函数曲线',
            actions: [{ type: 'highlight', target: 'anim-function' }],
          },
          {
            id: 'step-function-adjust-domain',
            label: '调节定义域范围',
            actions: [{ type: 'highlight', target: 'ctrl-xmax' }],
          },
          {
            id: 'step-function-switch-expression',
            label: '切换到高频函数',
            actions: [{ type: 'highlight', target: 'ctrl-expression' }],
          },
        ],
        interactions: [
          {
            id: 'rule-graph-xmax',
            trigger: { type: 'control-change', source: 'ctrl-xmax', valueKey: 'graphMax' },
            effects: [{ type: 'set-animation-state', target: 'anim-function', state: 'xMax', valueFrom: 'graphMax' }],
          },
          {
            id: 'rule-graph-expression',
            trigger: { type: 'control-change', source: 'ctrl-expression' },
            effects: [
              {
                type: 'set-animation-state',
                target: 'anim-function',
                state: 'expression',
                value: 'Math.sin(2*x)',
              },
            ],
          },
        ],
        stateDefaults: {
          visible: ['function-title', 'function-desc', 'anim-function', 'ctrl-xmax', 'ctrl-expression'],
          highlighted: [],
          controls: {
            graphMax: 6.28,
          },
        },
        notes: [{ id: 'function-note-1', content: '引导学生比较 sin(x) 与 sin(2x) 的周期差异。' }],
        transition: 'slide-left',
      },
    ],
  };
}

function createChemExampleDeck(): SceneDeck {
  const timestamp = nowIso();
  return {
    id: 'admin-example-chem-lab',
    version: 1,
    meta: {
      title: '示例 · 化学反应速率演示',
      subject: 'chemistry',
      grade: 'junior_3',
      theme: 'lab-green',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    scenes: [
      {
        id: 'chem-scene-1',
        kind: 'simulation',
        layout: 'full',
        blocks: [
          {
            id: 'chem-title',
            type: 'title',
            content: '化学反应速率：条件变化的可视化',
            style: {},
          },
          {
            id: 'anim-chem',
            type: 'animation',
            component: 'ChemReaction',
            renderer: 'svg',
            params: {
              reactants: '2H₂ + O₂',
              products: '2H₂O',
              condition: '点火',
              speed: 1,
            },
            interactive: true,
            style: {},
          },
          {
            id: 'ctrl-speed',
            type: 'control',
            controlType: 'slider',
            label: '反应速率',
            valueKey: 'chemSpeed',
            min: 0.5,
            max: 3,
            step: 0.1,
            defaultValue: 1,
            style: {},
          },
          {
            id: 'chem-tip',
            type: 'callout',
            content: '可提问：速率变化是否改变反应前后物质守恒关系？',
            style: {},
          },
        ],
        timeline: [
          {
            id: 'step-chem-show-tip',
            label: '提出守恒问题',
            actions: [{ type: 'show', target: 'chem-tip' }],
          },
          {
            id: 'step-chem-highlight-animation',
            label: '聚焦反应动画',
            actions: [{ type: 'highlight', target: 'anim-chem' }],
          },
          {
            id: 'step-chem-hide-tip',
            label: '收起提示进入自由讨论',
            actions: [{ type: 'hide', target: 'chem-tip' }],
          },
        ],
        interactions: [
          {
            id: 'rule-chem-speed',
            trigger: { type: 'control-change', source: 'ctrl-speed', valueKey: 'chemSpeed' },
            effects: [{ type: 'set-animation-state', target: 'anim-chem', state: 'speed', valueFrom: 'chemSpeed' }],
          },
          {
            id: 'rule-chem-hover-tip',
            trigger: { type: 'hover', source: 'anim-chem' },
            effects: [{ type: 'highlight', target: 'chem-tip' }],
          },
        ],
        stateDefaults: {
          visible: ['chem-title', 'anim-chem', 'ctrl-speed'],
          highlighted: [],
          controls: {
            chemSpeed: 1,
          },
        },
        notes: [{ id: 'chem-note-1', content: '让学生先预测，再通过速度滑块观察反应节奏。' }],
        transition: 'slide-right',
      },
    ],
  };
}

export function getAdminExampleDocuments(): PresentationDocument[] {
  return [createForceExampleDeck(), createFunctionExampleDeck(), createChemExampleDeck()];
}

export function isAdminUserEmail(email: string | null | undefined): boolean {
  if (!email) {
    return false;
  }
  return email.trim().toLowerCase() === ADMIN_EMAIL.trim().toLowerCase();
}
