import Anthropic from '@anthropic-ai/sdk';
import { SlideshowSchema } from '@lumio/shared';
import { defaultRegistry } from '@lumio/animations';

const client = new Anthropic({ apiKey: process.env.CLAUDE_API_KEY });

const SYSTEM_PROMPT = `你是一个专业的K-12教育课件生成助手。
根据给定的主题、学科和年级，生成一个符合以下JSON schema的slideshow课件。

可用动画组件列表（从中选择合适的）：
{CATALOG}

输出要求：
- 每个 slide 至少包含1个 heading 元素和1个 animation 元素
- animation 元素的 renderer 字段必须来自可用组件列表
- params 字段必须符合对应组件的参数规范
- 总共生成5-8张幻灯片
- 只输出JSON，不要包含任何解释文字`;

export async function generateSlideshow(topic: string, subject: string, grade: string) {
  const catalog = JSON.stringify(defaultRegistry.getCatalog(), null, 2);
  const systemPrompt = SYSTEM_PROMPT.replace('{CATALOG}', catalog);

  const response = await client.messages.create({
    model: 'claude-opus-4-5-20251001',
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: `请为以下内容生成一个互动教学课件：
主题：${topic}
学科：${subject}
年级：${grade}

输出符合 Slideshow JSON schema 的内容，id 字段使用 UUID 格式。`,
      },
    ],
    system: systemPrompt,
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';

  // Extract JSON from response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found in response');

  const raw = JSON.parse(jsonMatch[0]);
  return SlideshowSchema.parse(raw);
}
