import { ReactNode } from 'react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout, isAuthenticated } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">
            HealthMate – Health ka Smart Dost
          </h1>
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <span className="text-gray-700">
                  Welcome, {user?.name}
                </span>
                <button
                  onClick={logout}
                  className="text-red-600 hover:text-red-800 font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link 
                href="/auth" 
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Login / Register
              </Link>
            )}
          </div>
        </div>
      </header>
      
      <main className="max-w-4xl mx-auto p-4">
        {children}
      </main>
      
      <footer className="bg-white border-t mt-8">
        <div className="max-w-4xl mx-auto px-4 py-4 text-center text-gray-600">
          <p>&copy; 2024 HealthMate. Your health companion.</p>
        </div>
      </footer>
    </div>
  )
}
