const STEPS = [
  {
    num: "01",
    title: "Structured filter in code",
    copy: "Your budget band, minimum rating, optional neighborhood and cuisine narrow 9,704 Bangalore Zomato listings before any model sees the request.",
  },
  {
    num: "02",
    title: "Capped candidate ranking",
    copy: "Up to 15 highest-rated matches are passed to the language model along with your dining notes to rank the top five and explain each pick.",
  },
  {
    num: "03",
    title: "Strict dataset grounding",
    copy: "Unknown IDs are dropped automatically. Every restaurant name, cuisine list, rating, vote count and estimated cost for two comes from the dataset.",
  },
] as const;

export function AboutPage() {
  return (
    <>
      <section className="hero" data-enter aria-labelledby="about-heading">
        <div className="hero__main">
          <p className="hero__kicker">How it works · Grounded architecture</p>
          <h1 id="about-heading" className="hero__title">
            Filter first, rank second
          </h1>
          <p className="hero__lede">
            Zomato AI Meal Finder pairs deterministic filtering over the public
            Bangalore Zomato dataset with LLM ranking so every recommendation is a
            real restaurant.
          </p>
        </div>
      </section>

      <ol className="about-grid">
        {STEPS.map((step) => (
          <li key={step.num} className="card about-step">
            <span className="about-step__num">{step.num}</span>
            <h2 className="about-step__title">{step.title}</h2>
            <p className="about-step__copy">{step.copy}</p>
          </li>
        ))}
      </ol>

      <div className="about-meta">
        <p className="about-meta__text">
          Built by <strong>Laxmi Rajan</strong> for NextLeap AI Bootcamp Assignment 1.
          Dataset: Hugging Face{" "}
          <code>ManikaSaini/zomato-restaurant-recommendation</code>.
        </p>
        <a className="btn btn--primary" href="#">
          Open restaurant finder
        </a>
      </div>
    </>
  );
}
