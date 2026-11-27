import { Chip } from "../Chip";

export function IdleState() {
  return (
    <div className="card state state--idle">
      <div className="state__orb" aria-hidden="true">
        <svg viewBox="0 0 48 48" className="state__orb-icon">
          <defs>
            <linearGradient
              id="idleGrad"
              x1="0"
              y1="0"
              x2="48"
              y2="48"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FF4B5C" />
              <stop offset="20%" stopColor="#FF9F1C" />
              <stop offset="40%" stopColor="#FFD23F" />
              <stop offset="60%" stopColor="#3BD671" />
              <stop offset="80%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>
          </defs>
          <path
            d="M14 8v12a6 6 0 0 0 6 6v14M10 8v10M18 8v10"
            fill="none"
            stroke="url(#idleGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M32 8c3.3 0 6 3.6 6 8s-2.7 8-6 8v16"
            fill="none"
            stroke="url(#idleGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="38" cy="10" r="3" fill="url(#idleGrad)" />
        </svg>
      </div>
      <h2 className="state__title">Enter your preferences to see top picks</h2>
      <p className="state__copy">
        Fill in your location, budget, and cravings. Our AI will rank the best
        spots with match explanations.
      </p>
      <div className="chip-row chip-row--center">
        <Chip>Date night in Indiranagar</Chip>
        <Chip>Cozy ramen under ₹800</Chip>
        <Chip>Rooftop brunch</Chip>
      </div>
    </div>
  );
}
