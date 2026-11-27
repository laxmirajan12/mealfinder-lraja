import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { Recommendation } from "../types";
import {
  budgetBand,
  capitalize,
  formatNumber,
  formatVotes,
  ratingBand,
} from "../utils";
import { Chip, toneAt } from "./Chip";
import { Icon } from "./Icon";

interface RestaurantCardProps {
  restaurant: Recommendation;
  index: number;
}

export function RestaurantCard({ restaurant, index }: RestaurantCardProps) {
  const { rank: apiRank, name, cuisines, rating, votes, cost_for_two, location } =
    restaurant;
  const rank = apiRank || index + 1;
  const rankClass = rank <= 5 ? `rank--${rank}` : "rank--n";
  const band = budgetBand(cost_for_two);

  const textRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  // Offer "Read more" only when the clamped text actually overflows.
  useLayoutEffect(() => {
    const el = textRef.current;
    if (el && !expanded) setOverflows(el.scrollHeight > el.clientHeight + 1);
  }, [restaurant.explanation, expanded]);

  const style = { animationDelay: `${index * 60}ms` } as CSSProperties;

  return (
    <li className="card rest-card" style={style}>
      <div className="rest-card__head">
        <div className="rest-card__title">
          <span className={`rank ${rankClass}`} aria-label={`Rank ${rank}`}>
            {rank}
          </span>
          <div className="rest-card__name-wrap">
            <h3 className="rest-card__name">{name}</h3>
            <div className="chip-row">
              {cuisines.map((cuisine, i) => (
                <Chip key={cuisine} tone={toneAt(i)}>
                  {cuisine}
                </Chip>
              ))}
            </div>
          </div>
        </div>
        <div className="rest-card__rating">
          <span className={`rating-badge rating-badge--${ratingBand(rating)}`}>
            <Icon name="star" filled />
            {rating.toFixed(1)}
          </span>
          <span className="votes">{formatVotes(votes)} votes</span>
        </div>
      </div>

      <div className="rest-card__meta">
        <span className="rest-card__cost">₹{formatNumber(cost_for_two)} for two</span>
        <span className={`budget-badge budget-badge--${band}`}>{capitalize(band)}</span>
        <span className="rest-card__loc">
          <Icon name="location_on" />
          {location}
        </span>
      </div>

      <div className="why">
        <span className="eyebrow eyebrow--accent">Why this pick</span>
        <p ref={textRef} className={`why__text${expanded ? "" : " is-clamped"}`}>
          {restaurant.explanation}
        </p>
        {(overflows || expanded) && (
          <button
            type="button"
            className="why__toggle"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
      </div>
    </li>
  );
}
