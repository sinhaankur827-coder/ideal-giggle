import type { Metadata, Viewport } from 'next'
import { Space_Mono, Inter } from 'next/font/google'

import './globals.css'

const _spaceMono = Space_Mono({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-space-mono' })
const _inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Tetris',
  description: 'A modern Tetris game for web and mobile',
}

export const viewport: Viewport = {
  themeColor: '#0a0e14',
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${_spaceMono.variable} ${_inter.variable} font-mono antialiased`}>{children}</body>
    </html>
  )
}
