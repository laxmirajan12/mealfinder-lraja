import { Icon } from "./Icon";

export function Hero() {
  return (
    <section className="hero">
      <p className="hero__eyebrow">
        <Icon name="auto_awesome" filled />
        AI-curated dining
      </p>
      <h1 className="hero__title">
        Find your <span className="rainbow-text">next</span> meal, ranked for you
      </h1>
      <p className="hero__lede">
        Tell our AI what you are craving. We filter the Zomato dataset first,
        then rank only those real matches with grounded explanations.
      </p>
    </section>
  );
}
