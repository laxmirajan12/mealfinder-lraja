import type { Route } from "../hooks/useRoute";

interface AppHeaderProps {
  route: Route;
  locationCount: number;
}

export function AppHeader({ route, locationCount }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="wrap app-header__inner">
        <a
          className="app-header__brand"
          href="#"
          aria-label="Zomato AI Meal Finder, go to home"
        >
          <svg className="logo-mark" viewBox="0 0 28 28" aria-hidden="true">
            <rect width="28" height="28" rx="7" fill="#b8381f" />
            <path
              d="M9.5 7.5v5.5a2.5 2.5 0 0 0 2.5 2.5v5M7.5 7.5v4.5M11.5 7.5v4.5"
              fill="none"
              stroke="#fffdf9"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M17.5 7.5c1.8 0 3 1.9 3 4.2s-1.2 4.3-3 4.3v4.5"
              fill="none"
              stroke="#fffdf9"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="app-header__name">Zomato AI Meal Finder</span>
        </a>

        <nav className="app-header__nav" aria-label="Primary">
          <a
            className="nav-link"
            href="#"
            aria-current={route === "home" ? "page" : undefined}
          >
            Finder
          </a>
          <a
            className="nav-link"
            href="#about"
            aria-current={route === "about" ? "page" : undefined}
          >
            How it works
          </a>
          <span className="nav-badge" aria-label="Dataset status">
            <span className="nav-badge__dot" aria-hidden="true" />
            {locationCount > 0 ? `${locationCount} areas indexed` : "Bangalore dataset"}
          </span>
        </nav>
      </div>
    </header>
  );
}
