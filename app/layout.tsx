import { Nunito } from 'next/font/google'
import type { Metadata } from 'next'
import './globals.css'

const nunito = Nunito({ subsets: ['latin'], variable: '--font-suite' })

export const metadata: Metadata = {
  title: 'IEHT',
  description: 'Public IEHT website.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={nunito.variable}>{children}</body></html>
}
