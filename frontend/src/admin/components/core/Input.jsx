import { forwardRef } from 'react'
import { cn } from '../../utils/cn'

export const Input = forwardRef(({ 
  type = 'text',
  error,
  leftIcon,
  rightIcon,
  className,
  ...props 
}, ref) => {
  return (
    <div className="w-full">
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          type={type}
          className={cn(
            'w-full h-10 px-4 rounded-input border transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-transparent',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'dark:bg-gray-800 dark:border-gray-700 dark:text-white',
            error ? 'border-primary-red' : 'border-gray-300',
            leftIcon && 'pl-10',
            rightIcon && 'pr-10',
            className
          )}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            {rightIcon}
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1 text-sm text-primary-red">{error}</p>
      )}
    </div>
  )
})

Input.displayName = 'Input'
