import { cva } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium',
  {
    variants: {
      tone: {
        neutral: 'border-white/[0.08] bg-white/[0.04] text-zinc-300',
        accent: 'border-[#C8F65D]/30 bg-[#C8F65D]/10 text-[#C8F65D]',
        success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
        warning: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
        danger: 'border-red-500/30 bg-red-500/10 text-red-300',
        info: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
      },
    },
    defaultVariants: {
      tone: 'neutral',
    },
  },
);

export function Badge({ className, tone, ...props }) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
