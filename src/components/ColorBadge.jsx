import { Badge } from '@/components/ui/badge'

/**
 * A Badge that displays a colored dot indicator next to the category name.
 * Falls back to the default secondary badge style if no color is set.
 */
export default function ColorBadge({ color, children, className = '', ...props }) {
  if (!color) {
    return (
      <Badge variant="secondary" className={className} {...props}>
        {children}
      </Badge>
    )
  }

  return (
    <Badge
      variant="outline"
      className={`gap-1.5 ${className}`}
      {...props}
    >
      <span
        className="size-2.5 rounded-full shrink-0"
        style={{ backgroundColor: color }}
        aria-hidden
      />
      {children}
    </Badge>
  )
}
