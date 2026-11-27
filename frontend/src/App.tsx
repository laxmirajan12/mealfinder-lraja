import { useEffect, useRef, useState } from "react";
import { AboutPage } from "./components/AboutPage";
import { AppFooter } from "./components/AppFooter";
import { AppHeader } from "./components/AppHeader";
import { Hero } from "./components/Hero";
import { PreferencesForm } from "./components/PreferencesForm";
import { ResultsPanel } from "./components/ResultsPanel";
import { useMeta } from "./hooks/useMeta";
import { useRecommendations } from "./hooks/useRecommendations";
import { useRoute } from "./hooks/useRoute";
import type { Preferences } from "./types";

export default function App() {
  const route = useRoute();
  const meta = useMeta();
  const { state, run, retry } = useRecommendations();
  const locationRef = useRef<HTMLInputElement | null>(null);
  const [preset, setPreset] = useState<Preferences | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route]);

  function focusLocation() {
    const input = locationRef.current;
    if (!input) return;
    input.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => input.focus(), 250);
  }

  function handlePreset(prefs: Preferences) {
    setPreset({ ...prefs });
    run(prefs);
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <AppHeader route={route} locationCount={meta.locations.length} />

      <main id="main-content" className="page">
        <div className="wrap">
          {route === "about" ? (
            <AboutPage />
          ) : (
            <>
              <Hero locationCount={meta.locations.length} cuisineCount={meta.cuisines.length} />
              <div className="layout">
                <PreferencesForm
                  meta={meta}
                  loading={state.status === "loading"}
                  locationRef={locationRef}
                  preset={preset}
                  onSubmit={run}
                />
                <ResultsPanel
                  state={state}
                  onRetry={retry}
                  onAdjust={focusLocation}
                  onSelectPreset={handlePreset}
                />
              </div>
            </>
          )}
        </div>
      </main>

      <AppFooter />
    </>
  );
}
