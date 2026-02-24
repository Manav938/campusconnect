import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-bold text-[#111827] mb-2">404</h1>
      <p className="text-[#6B7280] mb-4">Page not found.</p>
      <Link to="/home">
        <Button>Go to Home</Button>
      </Link>
    </div>
  )
}
