import { ChevronDown } from 'lucide-react'
import useReveal from '../hooks/useReveal'
import TrendingProducts from './TrendingProducts'

function RevealItem({ children, delay = 0, className = '' }) {
  const [elementRef, isVisible] = useReveal()

  return (
    <div
      ref={elementRef}
      className={`transition-all duration-[800ms] ease-out ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

function Home() {
  return (
    <main className="h-[calc(100vh-4rem)] snap-y snap-mandatory scroll-smooth overflow-y-auto bg-background text-foreground">
      <section className="relative flex h-[calc(100vh-4rem)] snap-start items-center justify-center overflow-hidden px-6 py-32 sm:px-10">
        <img
          src="/hero.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="relative z-10 flex max-w-4xl flex-col items-center text-center">
          <RevealItem>
            <h1 className="bg-[linear-gradient(105deg,#18181B_10%,#52525B_42%,#8B5CF6_62%,#7C3AED_92%)] bg-clip-text text-[64px] font-black leading-[0.88] tracking-[-4px] text-transparent drop-shadow-[0_0_12px_rgba(139,92,246,0.18)] sm:text-[104px] sm:tracking-[-6px] lg:text-[148px]">
              A2FPS
            </h1>
          </RevealItem>
          <RevealItem delay={120} className="mt-6">
            <p className="max-w-[700px] text-xl font-medium leading-snug tracking-[-0.02em] text-foreground/90 drop-shadow-[0_2px_12px_rgba(255,255,255,0.8)] sm:text-2xl lg:text-[30px]">
              Catálogo de videojuegos y consolas para comprar o alquilar, sin trámites.
            </p>
          </RevealItem>
          <RevealItem delay={240} className="mt-8">
            <a
              href="#tendencias"
              className="inline-flex min-h-14 items-center justify-center rounded-full bg-accent px-9 py-4 text-base font-bold text-white shadow-[0_8px_24px_rgba(139,92,246,0.25)] transition-all duration-300 hover:scale-105 hover:bg-accent-hover hover:shadow-[0_10px_30px_rgba(124,58,237,0.30)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Explorar catálogo
            </a>
          </RevealItem>
        </div>

        <a
          href="#tendencias"
          aria-label="Bajar a tendencias"
          className="absolute bottom-8 left-1/2 z-10 flex h-12 w-12 -translate-x-1/2 animate-scroll-bounce items-center justify-center rounded-full border border-accent/70 bg-background/35 text-accent-hover shadow-[0_0_18px_rgba(139,92,246,0.65)] backdrop-blur-sm transition-all hover:scale-110 hover:border-accent hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <ChevronDown size={28} strokeWidth={1.5} />
        </a>
      </section>
      <div id="tendencias" className="snap-start">
        <TrendingProducts />
      </div>
    </main>
  )
}

export default Home
