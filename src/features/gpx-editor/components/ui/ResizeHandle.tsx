import { cn } from '@/lib/utils'
import { Separator } from 'react-resizable-panels'

interface ResizeHandleProps {
  orientation: 'horizontal' | 'vertical'
  className?: string
}

export function ResizeHandle({ orientation, className }: ResizeHandleProps) {
  const isVertical = orientation === 'vertical'

  return (
    <Separator
      className={cn(
        'group relative flex items-center justify-center bg-transparent transition-colors',
        isVertical
          ? 'w-2 cursor-col-resize hover:bg-primary/20 active:bg-primary/30'
          : 'h-2 cursor-row-resize hover:bg-primary/20 active:bg-primary/30',
        className
      )}
    >
      <div
        className={cn(
          'flex items-center justify-center rounded-full transition-colors',
          isVertical
            ? 'h-8 w-1 flex-col gap-[3px] bg-border group-hover:bg-primary/60'
            : 'h-1 w-8 flex-row gap-[3px] bg-border group-hover:bg-primary/60'
        )}
      >
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className={cn(
              'rounded-full bg-muted-foreground/40 group-hover:bg-primary-foreground/80',
              isVertical ? 'h-[2px] w-[4px]' : 'h-[4px] w-[2px]'
            )}
          />
        ))}
      </div>
    </Separator>
  )
}
