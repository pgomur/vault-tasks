import { type ComponentProps, type ReactElement, type ReactNode, forwardRef } from 'react'
import { Button } from '@/components/ui/button'

interface BarButtonProps extends ComponentProps<typeof Button> {
  icon: ReactNode
  label: string
}

export const BarButton = forwardRef<HTMLButtonElement, BarButtonProps>(function BarButton(
  { icon, label, ...props },
  ref,
): ReactElement {
  return (
    <Button
      ref={ref}
      variant="ghost"
      size="sm"
      className="h-8 gap-1.5 px-1.5 has-[>svg]:px-1.5 sm:px-2 sm:has-[>svg]:px-2"
      {...props}
    >
      {icon}
      <span className="sr-only sm:not-sr-only">{label}</span>
    </Button>
  )
})
