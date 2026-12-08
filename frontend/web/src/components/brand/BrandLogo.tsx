import { cn } from '@qzda/web-utils';

/** 品牌规范色（来自 Opclaw VI：紫 #6D28D9 / 橙 #FF7A1B） */
export const BRAND_PURPLE = '#6D28D9';
export const BRAND_ORANGE = '#FF7A1B';
export const BRAND_MONO = '#171717';

type Variant = 'mark' | 'icon';
type Tone = 'color' | 'inverse' | 'mono';

/**
 * 站点 Logo —— 统一使用品牌图片 /logo.png。
 * 保留 variant / tone 形参以兼容既有调用点（当前图片方案下不参与渲染）。
 */
export function BrandLogo({
  className,
  title = 'Opclaw',
}: {
  variant?: Variant;
  tone?: Tone;
  className?: string;
  title?: string;
}) {
  return (
    <img
      src="/logo.png"
      alt={title}
      draggable={false}
      className={cn('select-none object-contain', className)}
    />
  );
}
