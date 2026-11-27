import type { Route } from "../hooks/useRoute";

interface AppHeaderProps {
  route: Route;
}

export function AppHeader({ route }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header__inner">
        <a
          className="app-header__brand"
          href="#"
          aria-label="Zomato AI Meal Finder, go to home"
        >
          <svg className="logo-mark" viewBox="0 0 32 32" aria-hidden="true">
            <defs>
              <linearGradient
                id="logoGrad"
                x1="0"
                y1="0"
                x2="32"
                y2="32"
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
            <circle cx="16" cy="16" r="15" fill="#1e1e1e" stroke="url(#logoGrad)" strokeWidth="2" />
            <path
              d="M11 8v6a3 3 0 0 0 3 3v7M9 8v5M13 8v5"
              fill="none"
              stroke="url(#logoGrad)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M21 8c2 0 3.5 2.2 3.5 5S23 18 21 18v6"
              fill="none"
              stroke="url(#logoGrad)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="app-header__name">Zomato AI Meal Finder</span>
        </a>
        <nav className="app-header__nav" aria-label="Primary">
          <a
            className="pill-link"
            href="#about"
            aria-current={route === "about" ? "page" : undefined}
          >
            About
          </a>
        </nav>
      </div>
      <div className="rainbow-line" aria-hidden="true" />
    </header>
  );
}
