import Image from 'next/image'

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
      <Image src="/images/ie-logo-inverted.png" alt="Inside Edge Hockey Training" width={178} height={77} className="suite-logo" priority />
      <p className="mt-6 mb-4 text-sm font-bold uppercase tracking-widest text-primary">IEHT Suite</p>
      <h1 className="text-3xl font-semibold tracking-tight">IEHT</h1>
      <p className="mt-4 text-foreground">This application is being prepared.</p>
    </main>
  )
}
