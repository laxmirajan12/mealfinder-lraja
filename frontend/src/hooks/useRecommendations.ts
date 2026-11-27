import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, postRecommendations } from "../api";
import type { Preferences, ViewState } from "../types";

const NO_MATCH_COPY =
  "No restaurants matched these preferences. Try broadening your cuisine or lowering the rating filter.";

export function useRecommendations() {
  const [state, setState] = useState<ViewState>({ status: "idle" });
  const lastPrefs = useRef<Preferences | null>(null);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const run = useCallback(async (prefs: Preferences) => {
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    lastPrefs.current = prefs;
    setState({ status: "loading", prefs });

    try {
      const data = await postRecommendations(prefs, abort.signal);
      if (abort.signal.aborted) return;

      if (!data.recommendations?.length) {
        setState({
          status: "empty",
          prefs,
          summary: data.summary || NO_MATCH_COPY,
        });
        return;
      }
      setState({ status: "success", prefs, data });
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setState({
        status: "error",
        message:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
      });
    }
  }, []);

  const retry = useCallback(() => {
    if (lastPrefs.current) void run(lastPrefs.current);
  }, [run]);

  return { state, run, retry };
}
