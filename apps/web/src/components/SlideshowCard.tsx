import type { SlideshowMeta } from '@lumio/shared';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical, Edit, Share2, Trash2, Clock } from 'lucide-react';

type SlideshowCardProps = {
  slideshow: {
    id: string;
    title: string;
    subject: string;
    grade: string;
    updatedAt: string;
  };
  onDelete: (id: string) => void;
  onShare: (id: string) => void;
};

const subjectLabels: Record<string, string> = {
  physics: '物理',
  chemistry: '化学',
  math: '数学',
  biology: '生物',
  history: '历史',
  geography: '地理',
};

const gradeLabels: Record<string, string> = {
  primary_1: '小学一年级',
  primary_2: '小学二年级',
  primary_3: '小学三年级',
  primary_4: '小学四年级',
  primary_5: '小学五年级',
  primary_6: '小学六年级',
  junior_1: '初一',
  junior_2: '初二',
  junior_3: '初三',
  senior_1: '高一',
  senior_2: '高二',
  senior_3: '高三',
};

export function SlideshowCard({ slideshow, onDelete, onShare }: SlideshowCardProps) {
  const updatedAt = new Date(slideshow.updatedAt).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <Card className="hover:shadow-md transition-shadow group relative">
      <Link href={`/dashboard/editor/${slideshow.id}`} className="absolute inset-0 z-0" aria-label={slideshow.title} />
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base line-clamp-2">{slideshow.title}</CardTitle>
          <div className="relative z-10">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/editor/${slideshow.id}`}>
                  <Edit className="h-4 w-4 mr-2" />
                  编辑
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onShare(slideshow.id)}>
                <Share2 className="h-4 w-4 mr-2" />
                分享
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => onDelete(slideshow.id)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                删除
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pb-3 relative z-10">
        <div className="flex gap-2 flex-wrap">
          <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-700">
            {subjectLabels[slideshow.subject] ?? slideshow.subject}
          </span>
          <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
            {gradeLabels[slideshow.grade] ?? slideshow.grade}
          </span>
        </div>
      </CardContent>
      <CardFooter className="pt-0 relative z-10">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          {updatedAt}
        </div>
        <Button asChild size="sm" variant="outline" className="ml-auto">
          <Link href={`/dashboard/editor/${slideshow.id}`}>编辑</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
