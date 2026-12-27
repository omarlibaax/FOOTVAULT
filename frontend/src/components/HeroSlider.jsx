import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { image, jerseyLine, money } from '../services/format.js'

export default function HeroSlider({ products }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const slides = products.slice(0, 3)
  const current = slides[index] || slides[0]

  useEffect(() => {
    if (paused || slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), 7000)
    return () => clearTimeout(timer)
  }, [index, paused, slides.length])

  return (
    <section
      aria-label="Featured jerseys"
      className="relative border-b border-line md:min-h-[470px] lg:min-h-[540px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hero-mask relative -mx-4 h-[340px] overflow-hidden sm:-mx-6 sm:h-[420px] md:absolute md:inset-y-0 md:left-auto md:right-0 md:mx-0 md:h-auto md:w-[56%] lg:right-[11%] lg:w-[50%]">
        {slides.map((p, i) => (
          <img
            key={p.id}
            src={image(p.hero_image || p.main_image)}
            alt={i === index ? p.product_name : ''}
            aria-hidden={i !== index}
            fetchpriority={i === 0 ? 'high' : 'auto'}
            className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-700 ${i === index ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col justify-center py-8 md:min-h-[470px] md:w-[46%] md:py-12 lg:min-h-[540px]">
        <p className="text-xs uppercase tracking-[0.22em] text-mute">Authentic football jerseys</p>
        <h1 className="mt-3 text-[clamp(3rem,7vw,6.25rem)] font-bold !leading-[0.95] tracking-[-0.035em]">Wear the <br />game.</h1>
        <p className="mt-7 max-w-[42ch] text-mute">Official football jerseys from the world’s biggest clubs and national teams. Authentic. Premium. Always.</p>
        <Link to="/shop" className="btn-lime mt-6 self-start">Shop Now <ArrowRight size={18} strokeWidth={1.75} aria-hidden /></Link>

        {slides.length > 1 && (
          <div className="mt-8 flex items-center gap-1 text-[13px] md:mt-10" role="group" aria-label="Choose a featured jersey">
            {slides.map((p, i) => (
              <button key={p.id} onClick={() => setIndex(i)} aria-label={`Show ${p.product_name}`} aria-current={i === index} className={`-ml-2 flex h-9 items-center gap-3 px-2 transition-colors ${i === index ? 'font-semibold text-lime' : 'text-faint hover:text-white'}`}>
                0{i + 1}
                <span className={`h-0.5 bg-lime transition-all duration-500 ${i === index ? 'w-8' : 'w-0'}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      {current && (
        <Link to={`/product/${current.id}`} className="group absolute right-0 top-[230px] z-10 text-right sm:top-[320px] md:bottom-10 md:top-auto md:bg-transparent md:text-left lg:bottom-auto lg:top-[42%]">
          <span className="block bg-ink/75 px-3 py-2 md:bg-ink/60 lg:bg-transparent lg:p-0">
            <span className="block text-sm font-semibold uppercase tracking-[0.08em]">{current.club_name}</span>
            <span className="block text-[13px] uppercase tracking-[0.06em] text-mute">{jerseyLine(current)}</span>
            <span className="my-2.5 hidden h-px w-4 bg-white lg:block" />
            <span className="block font-semibold text-lime">{money(current.final_price)}</span>
          </span>
        </Link>
      )}
    </section>
  )
}
