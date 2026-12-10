import { cva } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F65D]/70 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        primary: 'bg-[#C8F65D] text-[#0C0D10] font-semibold hover:bg-[#D5FA7B] shadow-[0_1px_2px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.4)]',
        secondary: 'border border-white/[0.1] bg-white/[0.04] text-zinc-100 hover:bg-white/[0.08] hover:border-white/[0.16]',
        ghost: 'text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100',
        danger: 'border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-9 px-3.5 text-[13px]',
        icon: 'h-8 w-8 p-0',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      size: 'md',
    },
  },
);

export function Button({ className, variant, size, ...props }) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
