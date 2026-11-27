import { Icon } from "./Icon";

const STEPS = [
  {
    icon: "tune",
    tone: "red",
    title: "1. You set the filters",
    copy: "Set a budget and minimum rating. Location and cuisine are optional — leave them blank to see every matching restaurant.",
  },
  {
    icon: "filter_alt",
    tone: "blue",
    title: "2. We filter the dataset",
    copy: "Only real Zomato restaurants that match your filters become candidates, best rated first.",
  },
  {
    icon: "auto_awesome",
    tone: "violet",
    title: "3. AI ranks and explains",
    copy: "The model ranks only those candidates and says why each one fits. It can't add restaurants of its own.",
  },
] as const;

export function AboutPage() {
  return (
    <>
      <section className="hero about-page" aria-labelledby="about-heading">
        <p className="hero__eyebrow">
          <Icon name="info" filled />
          About
        </p>
        <h1 id="about-heading" className="hero__title">
          Made by <span className="rainbow-text">Laxmi Rajan</span>
        </h1>
        <p className="hero__lede">for NextLeap AI Bootcamp Assignment 1</p>
      </section>

      <section className="about about-page__body">
        <p className="about__lede">
          Zomato AI Recommender helps you pick where to eat. Every restaurant on
          screen comes from the filtered Zomato dataset, never from model
          invention.
        </p>
        <ol className="about__steps">
          {STEPS.map((step) => (
            <li key={step.title} className="card about__step">
              <span className={`about__icon about__icon--${step.tone}`}>
                <Icon name={step.icon} />
              </span>
              <h2 className="about__title">{step.title}</h2>
              <p className="about__copy">{step.copy}</p>
            </li>
          ))}
        </ol>
        <a className="btn btn--secondary about-page__back" href="#">
          Back to recommender
        </a>
      </section>
    </>
  );
}
