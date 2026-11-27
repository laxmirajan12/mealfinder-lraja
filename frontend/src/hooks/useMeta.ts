import { useEffect, useState } from "react";
import { fetchMeta } from "../api";
import type { Meta } from "../types";

const EMPTY: Meta = { locations: [], cuisines: [] };

/** Location and cuisine suggestions from /api/meta (optional hints). */
export function useMeta(): Meta {
  const [meta, setMeta] = useState<Meta>(EMPTY);

  useEffect(() => {
    const controller = new AbortController();
    fetchMeta(controller.signal).then((result) => {
      if (result) setMeta(result);
    });
    return () => controller.abort();
  }, []);

  return meta;
}
