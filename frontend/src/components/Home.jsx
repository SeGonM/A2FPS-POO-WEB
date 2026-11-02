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
    <main className="min-h-screen bg-background text-foreground">
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-32 sm:px-10">
        <img
          src="/hero-nebula.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#141318_0%,transparent_24%,transparent_76%,#141318_100%),linear-gradient(180deg,#141318_0%,transparent_25%,transparent_70%,#141318_100%)]" />
        <div className="absolute inset-0 bg-[#141318]/35" />

        <div className="relative z-10 flex max-w-3xl flex-col items-center text-center">
          <RevealItem>
            <h1 className="text-[48px] font-semibold leading-[0.92] tracking-[-2px] text-foreground sm:text-[72px] lg:text-[96px]">
              A2FPS
            </h1>
          </RevealItem>
          <RevealItem delay={120} className="mt-6">
            <p className="max-w-[512px] text-base leading-relaxed text-foreground/60 sm:text-lg">
              Catálogo de videojuegos y consolas para comprar o alquilar, sin trámites.
            </p>
          </RevealItem>
          <RevealItem delay={240} className="mt-8">
            <a
              href="#tendencias"
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Explorar catálogo
            </a>
          </RevealItem>
        </div>

        <a
          href="#tendencias"
          aria-label="Bajar a tendencias"
          className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 animate-scroll-bounce text-foreground/70 transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <ChevronDown size={28} strokeWidth={1.5} />
        </a>
      </section>
      <div id="tendencias" className="scroll-mt-16">
        <TrendingProducts />
      </div>
    </main>
  )
}

export default Home
