import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useMutation, useQuery } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, MapPin, ArrowUpRight, Check } from 'lucide-react'
import { api, productsQuery } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Issue, Skeletons } from '@/components/ui/feedback'
import { Coffees } from '../catalog/CoffeeCard'
import { photo, regions, originPhoto } from '../product/model'

const slides = [
  {
    region: 'Loja',
    altitude: '1,850',
    image: 'loja',
    alt: 'Ripe coffee cherries overlooking the Andes at sunrise',
  },
  {
    region: 'Pichincha',
    altitude: '1,650',
    image: 'pichincha',
    alt: 'A highland coffee farm under the clouds',
  },
  {
    region: 'Galápagos',
    altitude: '420',
    image: 'galapagos',
    alt: 'Volcanic highlands above a Pacific bay',
  },
] as const
function Hero() {
  const [index, setIndex] = useState(0)
  const slide = slides[index]
  const move = (delta: number) =>
    setIndex((current) => (current + delta + slides.length) % slides.length)
  return (
    <section className="hero" aria-label="Coffee origins" aria-roledescription="carousel">
      <img
        key={slide.image}
        className="hero-image"
        fetchPriority="high"
        src={photo(slide.image)}
        alt={slide.alt}
      />
      <div className="wrap hero-inner">
        <div className="hero-content">
          <div className="eyebrow">
            <span />
            Ecuadorian specialty coffee
          </div>
          <h1>
            From the middle
            <br />
            <em>of the world.</em>
          </h1>
          <p>Discover single-origin coffees from Ecuador’s most extraordinary growing regions.</p>
          <Link to="/shop" className="button light-btn">
            Shop coffee <ArrowRight />
          </Link>
        </div>
        <div className="hero-bottom row">
          <div className="slide-controls">
            <button className="icon" onClick={() => move(-1)} aria-label="Previous origin">
              <ArrowLeft />
            </button>
            <button className="icon" onClick={() => move(1)} aria-label="Next origin">
              <ArrowRight />
            </button>
            <span>0{index + 1}</span>
            <div className="progress">
              <div style={{ width: `${(100 * (index + 1)) / slides.length}%` }} />
            </div>
            <span>03</span>
          </div>
          <Link
            className="location"
            to="/shop"
            search={{ region: slide.region }}
            aria-live="polite"
          >
            <MapPin />
            {slide.region}, Ecuador <span />
            {slide.altitude} m
          </Link>
        </div>
      </div>
    </section>
  )
}
function Featured() {
  const query = useQuery(productsQuery)
  return (
    <section className="wrap section featured">
      <div className="row section-title">
        <h2>Featured coffees</h2>
        <Link className="text-link" to="/shop">
          View all coffees <ArrowRight />
        </Link>
      </div>
      {query.isPending ? (
        <Skeletons />
      ) : query.isError ? (
        <Issue error={query.error} retry={query.refetch} />
      ) : query.data.length ? (
        <Coffees products={query.data.slice(0, 4)} />
      ) : (
        <p>New lots are on the way.</p>
      )}
    </section>
  )
}
function Newsletter() {
  const subscribe = useMutation({
    mutationFn: (email: string) => api<boolean>('newsletter', 'POST', email),
  })
  return (
    <section className="wrap newsletter">
      <div>
        <div className="eyebrow">Our newsletter</div>
        <h2>Notes from Ecuador</h2>
        <p>New harvests, brewing tips and stories from the farms.</p>
      </div>
      <div>
        {subscribe.isSuccess ? (
          <p className="flex gap-2" role="status">
            <Check />
            You’re on the demo list.
          </p>
        ) : (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              subscribe.mutate(String(new FormData(e.currentTarget).get('email')))
            }}
          >
            <Input
              type="email"
              required
              name="email"
              aria-label="Newsletter email"
              placeholder="Your email address"
            />
            <Button disabled={subscribe.isPending} type="submit">
              Subscribe
            </Button>
          </form>
        )}
        <Issue error={subscribe.error} />
        <small>Demo only. Use a sample email. No messages will be sent.</small>
      </div>
    </section>
  )
}
export function Home() {
  return (
    <>
      <Hero />
      <Featured />
      <section className="origins" id="origins">
        <div className="wrap section">
          <div className="eyebrow">Explore by origin</div>
          <h2>Five regions, one equator</h2>
          <div className="origin-grid">
            {regions.map((region) => (
              <Link key={region} to="/shop" search={{ region }}>
                <img alt="" loading="lazy" src={photo(originPhoto[region])} />
                <span>
                  {region}
                  <ArrowUpRight size={20} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap section story" id="story">
        <img
          loading="lazy"
          src={photo('farmer')}
          alt="A grower picking red coffee cherries by hand"
        />
        <div>
          <div className="eyebrow">Our story</div>
          <h2>Rooted in Ecuador</h2>
          <p>
            Coffee took root in Jipijapa, in the coastal province of Manabí, in the 19th century. As
            cultivation spread into the Andes, growers adapted to cooler nights, steeper slopes and
            very different harvests.
          </p>
          <p>
            At Latitude Zero, we tell it one lot at a time. Follow a harvest from the family plots
            of Finca Luz del Sur in Loja to the drying beds at Las Brisas. Discover how variety,
            shade and processing shape the flavors in your cup.
          </p>
          <Link className="text-link" to="/shop">
            Meet the coffees <ArrowRight />
          </Link>
          <small>Our growers and their farms are fictional profiles for this demo.</small>
        </div>
      </section>
      <Newsletter />
    </>
  )
}
