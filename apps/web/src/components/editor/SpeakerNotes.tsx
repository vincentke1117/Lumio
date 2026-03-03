'use client';

import { useEditorStore } from '@/stores/slideshowStore';

export function SpeakerNotes() {
  const { slideshow, currentSlideIndex, updateSlideSettings } = useEditorStore();

  if (!slideshow) return null;

  const slide = slideshow.slides[currentSlideIndex];
  if (!slide) return null;

  return (
    <div className="flex flex-col h-full px-4 py-2">
      <label className="text-xs text-muted-foreground mb-1">演讲者备注</label>
      <textarea
        className="flex-1 text-sm bg-transparent resize-none focus:outline-none placeholder:text-muted-foreground"
        placeholder="在此输入演讲者备注..."
        value={(slide as Record<string, unknown>).speakerNotes as string ?? ''}
        onChange={(e) =>
          updateSlideSettings(slide.id, { speakerNotes: e.target.value } as Parameters<typeof updateSlideSettings>[1])
        }
      />
    </div>
  );
}
