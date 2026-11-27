interface HeroProps {
  locationCount: number;
  cuisineCount: number;
}

export function Hero({ locationCount, cuisineCount }: HeroProps) {
  return (
    <section className="hero" data-enter aria-labelledby="hero-heading">
      <div className="hero__main">
        <p className="hero__kicker">Bangalore · 9,704 verified Zomato listings</p>
        <h1 id="hero-heading" className="hero__title">
          Restaurant finder for Bangalore
        </h1>
        <p className="hero__lede">
          Filter real Zomato restaurants by neighborhood, budget, cuisine and minimum
          rating first. The model ranks only those matching listings and explains why
          each table fits.
        </p>
      </div>

      <dl className="hero__stats" aria-label="Dataset summary">
        <div className="hero-stat">
          <dt className="hero-stat__label">Listings</dt>
          <dd className="hero-stat__num">9,704</dd>
        </div>
        <div className="hero-stat">
          <dt className="hero-stat__label">Areas</dt>
          <dd className="hero-stat__num">{locationCount > 0 ? locationCount : 93}</dd>
        </div>
        <div className="hero-stat">
          <dt className="hero-stat__label">Cuisines</dt>
          <dd className="hero-stat__num">{cuisineCount > 0 ? cuisineCount : 100}+</dd>
        </div>
      </dl>
    </section>
  );
}
