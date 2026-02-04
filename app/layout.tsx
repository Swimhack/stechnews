import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Image from 'next/image'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI News Curator | Strickland Technology',
  description: 'Personalized tech news curation powered by AI - Strickland Technology',
  icons: {
    icon: '/logo.jpg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-50">
          <header className="strickland-header">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center py-6">
                <div className="flex items-center space-x-4">
                  <Image
                    src="/logo.jpg"
                    alt="Strickland Technology Logo"
                    width={40}
                    height={40}
                    className="strickland-logo rounded-lg"
                  />
                  <div>
                    <h1 className="strickland-title">AI News Curator</h1>
                    <p className="strickland-subtitle">Powered by Strickland Technology</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">
                    {new Date().toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    Houston, TX
                  </div>
                </div>
              </div>
            </div>
          </header>
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </main>
          <footer className="bg-white border-t border-gray-200 mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <Image
                    src="/logo.jpg"
                    alt="Strickland Technology Logo"
                    width={24}
                    height={24}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-600">
                    © 2025 Strickland Technology. All rights reserved.
                  </span>
                </div>
                <div className="text-sm text-gray-500">
                  <a href="https://stricklandtechnology.net" className="hover:text-primary-600 transition-colors">
                    stricklandtechnology.net
                  </a>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}
