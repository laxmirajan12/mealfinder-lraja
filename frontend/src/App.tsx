import { useEffect, useRef } from "react";
import { AboutPage } from "./components/AboutPage";
import { AppFooter } from "./components/AppFooter";
import { AppHeader } from "./components/AppHeader";
import { Hero } from "./components/Hero";
import { PreferencesForm } from "./components/PreferencesForm";
import { ResultsPanel } from "./components/ResultsPanel";
import { useMeta } from "./hooks/useMeta";
import { useRecommendations } from "./hooks/useRecommendations";
import { useRoute } from "./hooks/useRoute";

export default function App() {
  const route = useRoute();
  const meta = useMeta();
  const { state, run, retry } = useRecommendations();
  const locationRef = useRef<HTMLInputElement | null>(null);

  // Each page starts at the top when navigated to.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route]);

  function focusLocation() {
    const input = locationRef.current;
    if (!input) return;
    input.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => input.focus(), 250);
  }

  return (
    <>
      <div className="bg-blobs" aria-hidden="true">
        <span className="bg-blob bg-blob--tl" />
        <span className="bg-blob bg-blob--br" />
      </div>

      <AppHeader route={route} />

      <main className="page">
        {route === "about" ? (
          <AboutPage />
        ) : (
          <>
            <Hero />
            <div className="layout">
              <PreferencesForm
                meta={meta}
                loading={state.status === "loading"}
                locationRef={locationRef}
                onSubmit={run}
              />
              <ResultsPanel state={state} onRetry={retry} onAdjust={focusLocation} />
            </div>
          </>
        )}
      </main>

      <AppFooter />
    </>
  );
}
