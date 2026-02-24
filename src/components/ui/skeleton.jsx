import { cn } from '@/lib/utils'

function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-[#E5E7EB]', className)}
      {...props}
    />
  )
}

export { Skeleton }
