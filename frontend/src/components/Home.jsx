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
          src="/hero-nebula.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(139,92,246,0.2),transparent_42%),linear-gradient(90deg,#141318_0%,rgba(20,19,24,0.35)_22%,rgba(20,19,24,0.15)_78%,#141318_100%),linear-gradient(180deg,#141318_0%,transparent_24%,transparent_72%,#141318_100%)]" />
        <div className="absolute inset-0 bg-[#080611]/30" />

        <div className="relative z-10 flex max-w-4xl flex-col items-center text-center">
          <RevealItem>
            <h1 className="bg-[linear-gradient(105deg,#FAFAFA_10%,#E9D5FF_42%,#C084FC_62%,#7C3AED_92%)] bg-clip-text text-[64px] font-black leading-[0.88] tracking-[-4px] text-transparent drop-shadow-[0_0_22px_rgba(168,85,247,0.65)] sm:text-[104px] sm:tracking-[-6px] lg:text-[148px]">
              A2FPS
            </h1>
          </RevealItem>
          <RevealItem delay={120} className="mt-6">
            <p className="max-w-[700px] text-xl font-medium leading-snug tracking-[-0.02em] text-foreground/85 drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] sm:text-2xl lg:text-[30px]">
              Catálogo de videojuegos y consolas para comprar o alquilar, sin trámites.
            </p>
          </RevealItem>
          <RevealItem delay={240} className="mt-8">
            <a
              href="#tendencias"
              className="inline-flex min-h-14 items-center justify-center rounded-full bg-[linear-gradient(110deg,#7C3AED,#A855F7,#D946EF)] px-9 py-4 text-base font-bold text-white shadow-[0_0_18px_rgba(168,85,247,0.75),0_0_48px_rgba(124,58,237,0.4)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_26px_rgba(216,70,239,0.9),0_0_64px_rgba(124,58,237,0.55)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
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
      <div id="tendencias" className="snap-start scroll-mt-16">
        <TrendingProducts />
      </div>
    </main>
  )
}

export default Home
