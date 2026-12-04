import type { ReactElement } from 'react'
import type { YAxisTickContentProps } from 'recharts'

const GAP = 8
const LINE_HEIGHT = 20

export function ProjectTick({ x, y, payload }: Partial<YAxisTickContentProps>): ReactElement {
  const name = String(payload?.value ?? '')
  const width = Math.max(Number(x ?? 0) - GAP, 0)
  return (
    <foreignObject x={0} y={Number(y ?? 0) - LINE_HEIGHT / 2} width={width} height={LINE_HEIGHT}>
      <div title={name} className="text-foreground truncate text-right text-xs leading-5 font-medium">
        {name}
      </div>
    </foreignObject>
  )
}
