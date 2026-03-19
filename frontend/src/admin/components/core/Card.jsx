import { cva } from 'class-variance-authority'
import { cn } from '../../utils/cn'

const cardVariants = cva(
  'rounded-card bg-white dark:bg-gray-800 transition-colors',
  {
    variants: {
      variant: {
        default: 'border border-gray-200 dark:border-gray-700',
        elevated: 'shadow-elevation-2',
        outlined: 'border-2 border-primary-blue',
      },
      padding: {
        none: '',
        small: 'p-4',
        medium: 'p-6',
        large: 'p-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      padding: 'medium',
    },
  }
)

export function Card({ variant, padding, className, children, ...props }) {
  return (
    <div className={cn(cardVariants({ variant, padding }), className)} {...props}>
      {children}
    </div>
  )
}
