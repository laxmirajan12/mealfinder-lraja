import { Icon } from "./Icon";
import { PillLabel } from "./PillLabel";

const STEPS = [
  {
    icon: "tune",
    tone: "red",
    title: "1. You set the filters",
    copy: "Choose a location, budget band, one or more cuisines, and a minimum rating.",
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

export function AboutSection() {
  return (
    <section className="about" id="about" tabIndex={-1} aria-labelledby="about-heading">
      <PillLabel as="div" large dot="rainbow">
        <h2 id="about-heading">About</h2>
      </PillLabel>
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
            <h3 className="about__title">{step.title}</h3>
            <p className="about__copy">{step.copy}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
