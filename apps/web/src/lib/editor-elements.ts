import { nanoid } from 'nanoid';
import { defaultRegistry } from '@lumio/animations';
import type { SlideElement } from '@lumio/shared';

export type InsertableElementType = 'heading' | 'text' | 'image' | 'animation' | 'formula' | 'code';

export function createDefaultElement(type: InsertableElementType): SlideElement {
  switch (type) {
    case 'heading':
      return {
        id: nanoid(),
        type: 'heading',
        content: '新建标题',
        style: {
          fontSize: 42,
          fontWeight: '700',
          color: '#0f172a',
          textAlign: 'left',
        },
      };
    case 'text':
      return {
        id: nanoid(),
        type: 'text',
        content: '双击或在右侧属性面板中编辑正文内容',
        style: {
          fontSize: 22,
          color: '#1f2937',
          lineHeight: 1.4,
        },
      };
    case 'image':
      return {
        id: nanoid(),
        type: 'image',
        src: '',
        alt: '',
        style: {
          width: '80%',
          height: 'auto',
          objectFit: 'contain',
        },
      };
    case 'animation': {
      const defaultAnimation = defaultRegistry.list()[0];
      if (defaultAnimation) {
        return {
          id: nanoid(),
          type: 'animation',
          component: defaultAnimation.name,
          renderer: defaultAnimation.renderer,
          params: {},
          interactive: true,
        };
      }
      return {
        id: nanoid(),
        type: 'animation',
        component: 'ForceVector',
        renderer: 'r3f',
        params: {},
        interactive: true,
      };
    }
    case 'formula':
      return {
        id: nanoid(),
        type: 'formula',
        latex: 'E = mc^2',
        displayMode: true,
      };
    case 'code':
      return {
        id: nanoid(),
        type: 'code',
        code: 'console.log("Hello Lumio");',
        language: 'javascript',
      };
    default: {
      const exhaustive: never = type;
      throw new Error(`Unsupported element type: ${exhaustive}`);
    }
  }
}

export function elementLabel(element: SlideElement): string {
  if (element.type === 'heading') return `标题: ${element.content.slice(0, 16) || '未命名'}`;
  if (element.type === 'text') return `正文: ${element.content.slice(0, 16) || '未命名'}`;
  if (element.type === 'image') return `图片: ${element.alt || '未命名'}`;
  if (element.type === 'animation') return `动画: ${element.component}`;
  if (element.type === 'formula') return '公式';
  return `代码: ${element.language}`;
}

