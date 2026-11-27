import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { Recommendation } from "../types";
import {
  budgetBand,
  capitalize,
  formatNumber,
  formatVotes,
  ratingBand,
} from "../utils";
import { Chip } from "./Chip";
import { Icon } from "./Icon";

interface RestaurantCardProps {
  restaurant: Recommendation;
  index: number;
}

export function RestaurantCard({ restaurant, index }: RestaurantCardProps) {
  const { rank: apiRank, name, cuisines, rating, votes, cost_for_two, location } =
    restaurant;
  const rank = apiRank || index + 1;
  const rankLabel = String(rank).padStart(2, "0");
  const band = budgetBand(cost_for_two);

  const textRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useLayoutEffect(() => {
    const el = textRef.current;
    if (el && !expanded) setOverflows(el.scrollHeight > el.clientHeight + 1);
  }, [restaurant.explanation, expanded]);

  const style = { animationDelay: `${index * 55}ms` } as CSSProperties;

  return (
    <li className="card rest-card" style={style}>
      <div className="rest-card__head">
        <div className="rest-card__title">
          <span
            className={`rank${rank === 1 ? " rank--1" : ""}`}
            aria-label={`Rank ${rank}`}
          >
            {rankLabel}
          </span>
          <div className="rest-card__name-wrap">
            <h3 className="rest-card__name">{name}</h3>
            <div className="chip-row">
              {cuisines.map((cuisine) => (
                <Chip key={cuisine}>{cuisine}</Chip>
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
        <span className="rest-card__cost">₹{formatNumber(cost_for_two)} est. for two</span>
        <span className="budget-badge">{capitalize(band)} budget</span>
        <span className="rest-card__loc">
          <Icon name="location_on" />
          {location}
        </span>
      </div>

      <div className="why">
        <span className="why__eyebrow">Why this table fits</span>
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
            {expanded ? "Show less" : "Show full note"}
          </button>
        )}
      </div>
    </li>
  );
}
