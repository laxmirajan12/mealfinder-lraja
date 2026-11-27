(() => {
  const form = document.getElementById("prefs-form");
  const submitBtn = document.getElementById("submit-btn");
  const submitLabel = document.getElementById("submit-label");
  const retryBtn = document.getElementById("retry-btn");
  const adjustBtn = document.getElementById("adjust-btn");
  const results = document.getElementById("results");
  const minRatingInput = document.getElementById("min_rating");
  const minRatingValue = document.getElementById("min_rating_value");
  const budgetHint = document.getElementById("budget-hint");
  const charCounter = document.getElementById("char-counter");
  const additionalInput = document.getElementById("additional_preferences");
  const locationError = document.getElementById("location-error");
  const cuisineError = document.getElementById("cuisine-error");
  const cuisineQuick = document.getElementById("cuisine-quick");

  const SUBMIT_LABEL = "Find restaurants";
  const LOADING_LABEL = "Finding picks…";

  const BUDGET_HINTS = {
    low: "Low: ₹500 or less for two",
    medium: "Medium: ₹501–1,500 for two",
    high: "High: above ₹1,500 for two",
  };

  // ---------- Form controls ----------

  function syncMinRating() {
    const value = Number(minRatingInput.value);
    minRatingValue.textContent = value.toFixed(1);
    minRatingInput.setAttribute("aria-valuenow", value.toFixed(1));
    minRatingInput.style.setProperty("--fill", `${(value / 5) * 100}%`);
  }

  minRatingInput.addEventListener("input", syncMinRating);
  syncMinRating();

  function syncCharCounter() {
    const length = additionalInput.value.length;
    charCounter.textContent = `${length} / 500`;
    charCounter.classList.toggle("value-pill--warn", length >= 450 && length < 500);
    charCounter.classList.toggle("value-pill--error", length >= 500);
  }

  additionalInput.addEventListener("input", syncCharCounter);
  syncCharCounter();

  form.querySelectorAll('input[name="budget"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      budgetHint.textContent = BUDGET_HINTS[radio.value] || "";
    });
  });

  // Datalist filters to the current value, which makes changing a prior
  // selection feel locked. Clear on focus so the full list reappears;
  // restore the previous value if the user leaves without picking again.
  function enableDatalistReselect(input) {
    let previous = input.value || "";

    input.addEventListener("focus", () => {
      previous = input.value;
      if (input.value) {
        input.value = "";
      }
    });

    input.addEventListener("blur", () => {
      if (!input.value.trim() && previous) {
        input.value = previous;
        syncQuickChips();
      }
    });

    input.addEventListener("change", () => {
      previous = input.value;
    });

    input.addEventListener("input", () => {
      if (input.value.trim()) {
        previous = input.value;
      }
    });
  }

  enableDatalistReselect(form.location);
  enableDatalistReselect(form.cuisine);

  function setFieldError(input, errorEl, message) {
    if (message) {
      errorEl.textContent = message;
      errorEl.hidden = false;
      input.setAttribute("aria-invalid", "true");
    } else {
      errorEl.hidden = true;
      input.removeAttribute("aria-invalid");
    }
  }

  form.location.addEventListener("input", () => {
    if (form.location.value.trim()) setFieldError(form.location, locationError, "");
  });
  form.cuisine.addEventListener("input", () => {
    if (form.cuisine.value.trim()) setFieldError(form.cuisine, cuisineError, "");
    syncQuickChips();
  });

  function syncQuickChips() {
    const current = form.cuisine.value.trim().toLowerCase();
    cuisineQuick.querySelectorAll(".chip--pick").forEach((chip) => {
      chip.classList.toggle(
        "is-selected",
        chip.dataset.cuisine.toLowerCase() === current
      );
    });
  }

  cuisineQuick.addEventListener("click", (event) => {
    const chip = event.target.closest(".chip--pick");
    if (!chip) return;
    const selected = chip.classList.contains("is-selected");
    form.cuisine.value = selected ? "" : chip.dataset.cuisine;
    if (form.cuisine.value) setFieldError(form.cuisine, cuisineError, "");
    syncQuickChips();
  });

  // ---------- Result states ----------

  const states = {
    idle: document.getElementById("state-idle"),
    loading: document.getElementById("state-loading"),
    empty: document.getElementById("state-empty"),
    error: document.getElementById("state-error"),
    success: document.getElementById("state-success"),
  };

  const emptySummary = document.getElementById("empty-summary");
  const emptyEcho = document.getElementById("empty-echo");
  const errorMessage = document.getElementById("error-message");
  const resultSummary = document.getElementById("result-summary");
  const resultMeta = document.getElementById("result-meta");
  const resultCards = document.getElementById("result-cards");
  const loadingTitle = document.getElementById("loading-title");

  let lastPayload = null;

  function showState(name) {
    Object.entries(states).forEach(([key, el]) => {
      el.classList.toggle("hidden", key !== name);
    });
    results.setAttribute("aria-busy", name === "loading" ? "true" : "false");
  }

  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle("is-loading", isLoading);
    submitBtn.setAttribute("aria-busy", isLoading ? "true" : "false");
    submitLabel.textContent = isLoading ? LOADING_LABEL : SUBMIT_LABEL;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function formatNumber(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n.toLocaleString("en-IN") : String(value);
  }

  function formatVotes(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return String(value);
    if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
    return String(n);
  }

  function budgetBand(cost) {
    const n = Number(cost);
    if (n <= 500) return "low";
    if (n <= 1500) return "medium";
    return "high";
  }

  function ratingBand(rating) {
    const n = Number(rating);
    if (n >= 4) return "high";
    if (n >= 3.5) return "mid";
    return "low";
  }

  function readPreferences() {
    const location = form.location.value.trim();
    const budget = form.budget.value;
    const cuisine = form.cuisine.value.trim();
    const additional = form.additional_preferences.value.trim();

    let valid = true;
    if (!location) {
      setFieldError(form.location, locationError, "Please enter a location.");
      valid = false;
    }
    if (!cuisine) {
      setFieldError(form.cuisine, cuisineError, "Please enter at least one cuisine.");
      valid = false;
    }
    if (!valid) {
      (location ? form.cuisine : form.location).focus();
      return null;
    }

    const min_rating = Number(form.min_rating.value);
    if (Number.isNaN(min_rating) || min_rating < 0 || min_rating > 5) {
      throw new Error("Minimum rating must be between 0 and 5.");
    }

    const payload = { location, budget, cuisine, min_rating };
    if (additional) {
      payload.additional_preferences = additional.slice(0, 500);
    }
    return payload;
  }

  function fillDatalist(id, values) {
    const list = document.getElementById(id);
    if (!list || !Array.isArray(values)) return;
    list.innerHTML = values
      .slice(0, 300)
      .map((value) => `<option value="${escapeHtml(value)}"></option>`)
      .join("");
  }

  async function loadMeta() {
    try {
      const response = await fetch("/api/meta");
      if (!response.ok) return;
      const data = await response.json();
      fillDatalist("location-options", data.locations || []);
      fillDatalist("cuisine-options", data.cuisines || []);
    } catch {
      // Meta hints are optional for v1.
    }
  }

  function renderEcho(prefs) {
    const chips = [
      ["location_on", "chip--c0", prefs.location],
      ["payments", "chip--c2", capitalize(prefs.budget)],
      ["dinner_dining", "chip--c1", prefs.cuisine],
      ["star", "chip--c5", `${Number(prefs.min_rating).toFixed(1)}+`],
    ];
    if (prefs.additional_preferences) {
      chips.push(["notes", "chip--c3", prefs.additional_preferences]);
    }
    emptyEcho.innerHTML = chips
      .map(
        ([icon, tone, text]) =>
          `<span class="chip ${tone}"><span class="material-symbols-outlined" aria-hidden="true">${icon}</span>${escapeHtml(text)}</span>`
      )
      .join("");
  }

  function capitalize(value) {
    const text = String(value || "");
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function renderCards(recommendations) {
    resultCards.innerHTML = recommendations
      .map((card, index) => {
        const rank = Number(card.rank) || index + 1;
        const rankClass = rank <= 5 ? `rank--${rank}` : "rank--n";
        const band = budgetBand(card.cost_for_two);
        const chips = (Array.isArray(card.cuisines) ? card.cuisines : [])
          .map(
            (cuisine, i) =>
              `<span class="chip chip--c${i % 6}">${escapeHtml(cuisine)}</span>`
          )
          .join("");
        const explanation = card.explanation || "";

        return `
          <li class="card rest-card" style="animation-delay:${index * 60}ms">
            <div class="rest-card__head">
              <div class="rest-card__title">
                <span class="rank ${rankClass}" aria-label="Rank ${rank}">${rank}</span>
                <div class="rest-card__name-wrap">
                  <h3 class="rest-card__name">${escapeHtml(card.name)}</h3>
                  <div class="chip-row">${chips}</div>
                </div>
              </div>
              <div class="rest-card__rating">
                <span class="rating-badge rating-badge--${ratingBand(card.rating)}">
                  <span class="material-symbols-outlined filled" aria-hidden="true">star</span>${escapeHtml(Number(card.rating).toFixed(1))}
                </span>
                <span class="votes">${escapeHtml(formatVotes(card.votes))} votes</span>
              </div>
            </div>
            <div class="rest-card__meta">
              <span class="rest-card__cost">₹${escapeHtml(formatNumber(card.cost_for_two))} for two</span>
              <span class="budget-badge budget-badge--${band}">${capitalize(band)}</span>
              <span class="rest-card__loc">
                <span class="material-symbols-outlined" aria-hidden="true">location_on</span>${escapeHtml(card.location)}
              </span>
            </div>
            <div class="why">
              <span class="eyebrow eyebrow--accent">Why this pick</span>
              <p class="why__text is-clamped">${escapeHtml(explanation)}</p>
              <button type="button" class="why__toggle" hidden aria-expanded="false">Read more</button>
            </div>
          </li>
        `;
      })
      .join("");
  }

  // Show "Read more" only for explanations that actually overflow two lines.
  function wireReadMore() {
    resultCards.querySelectorAll(".why").forEach((block) => {
      const text = block.querySelector(".why__text");
      const toggle = block.querySelector(".why__toggle");
      if (text.scrollHeight > text.clientHeight + 1) {
        toggle.hidden = false;
      }
      toggle.addEventListener("click", () => {
        const clamped = text.classList.toggle("is-clamped");
        toggle.textContent = clamped ? "Read more" : "Show less";
        toggle.setAttribute("aria-expanded", clamped ? "false" : "true");
      });
    });
  }

  function detailFromError(data, status) {
    if (data && typeof data.detail === "string") return data.detail;
    if (data && Array.isArray(data.detail)) {
      return data.detail
        .map((item) => item.msg || JSON.stringify(item))
        .join(" ");
    }
    if (status === 502 || status === 503) {
      return "The recommendation service failed. Please retry in a moment.";
    }
    return "Request failed. Check your inputs and try again.";
  }

  async function requestRecommendations(payload) {
    lastPayload = payload;
    loadingTitle.textContent = `Ranking top ${payload.cuisine} spots in ${payload.location}…`;
    showState("loading");
    setLoading(true);

    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        errorMessage.textContent = detailFromError(data, response.status);
        showState("error");
        return;
      }

      const recommendations = data.recommendations || [];
      if (!recommendations.length) {
        emptySummary.textContent =
          data.summary ||
          "No restaurants matched these preferences. Try broadening your cuisine or lowering the rating filter.";
        renderEcho(payload);
        showState("empty");
        return;
      }

      resultSummary.textContent = data.summary || "";
      resultMeta.textContent = `Based on ${data.candidate_count} matching restaurants`;
      renderCards(recommendations);
      showState("success");
      wireReadMore();
    } catch {
      errorMessage.textContent =
        "Could not reach the API. Confirm the server is running, then retry.";
      showState("error");
    } finally {
      setLoading(false);
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const payload = readPreferences();
      if (!payload) return;
      await requestRecommendations(payload);
    } catch (err) {
      errorMessage.textContent = err.message || "Invalid form values.";
      showState("error");
    }
  });

  retryBtn.addEventListener("click", async () => {
    if (lastPayload) {
      await requestRecommendations(lastPayload);
      return;
    }
    form.requestSubmit();
  });

  adjustBtn.addEventListener("click", () => {
    form.location.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => form.location.focus(), 250);
  });

  document.getElementById("year").textContent = new Date().getFullYear();

  showState("idle");
  loadMeta();
})();
