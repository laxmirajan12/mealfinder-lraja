import { useEffect, useState } from "react";

export type Route = "home" | "about";

/** Map the URL hash to a page. `#about` is the About page; anything else is home. */
function readRoute(): Route {
  return window.location.hash === "#about" ? "about" : "home";
}

/** Minimal hash-based routing so the About page has its own URL without a router dependency. */
export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(readRoute);

  useEffect(() => {
    const onChange = () => setRoute(readRoute());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return route;
}
