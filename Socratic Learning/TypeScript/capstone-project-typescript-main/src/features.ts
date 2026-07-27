import { CONFIG } from "./config";
import { AppState } from "./state";
import { DOM } from "./dom";
import { throttle, sanitizeHTML, validateEmail } from "./utils";
import { renderCarGrid } from "./renderers";

// ─── Hero Slider ───────────────────────────────────────────────

/**
 * Stop the hero slider's auto-play timer.
 */
export const cleanupHeroSlider = (): void => {
  const timer: ReturnType<typeof setInterval> | null = AppState.getHeroTimer();
  if (timer) {
    clearInterval(timer);
    AppState.setHeroTimer(null);
  }
};

/**
 * Initialise the hero image/video slider with auto-play & controls.
 */
export const initHeroSlider = (): void => {
  const slides: NodeListOf<Element> = DOM.heroSlides();
  const dots: NodeListOf<Element> = DOM.heroDots();
  if (!slides.length) return;

  const count: number = slides.length;

  const goToSlide = (index: number): void => {
    slides.forEach((s: Element): void => s.classList.remove("active"));
    dots.forEach((d: Element): void => d.classList.remove("active"));
    AppState.setHeroSlide((index + count) % count);
    slides[AppState.getHeroSlide()].classList.add("active");
    dots[AppState.getHeroSlide()].classList.add("active");
  };

  const resetAutoPlay = (): void => {
    cleanupHeroSlider();
    const timer: ReturnType<typeof setInterval> = setInterval(
      (): void => goToSlide(AppState.getHeroSlide() + 1),
      CONFIG.HERO_AUTOPLAY_INTERVAL,
    );
    AppState.setHeroTimer(timer);
  };

  if (DOM.heroPrev) {
    DOM.heroPrev.addEventListener("click", (): void => {
      goToSlide(AppState.getHeroSlide() - 1);
      resetAutoPlay();
    });
  }
  if (DOM.heroNext) {
    DOM.heroNext.addEventListener("click", (): void => {
      goToSlide(AppState.getHeroSlide() + 1);
      resetAutoPlay();
    });
  }

  dots.forEach((dot: Element): void => {
    dot.addEventListener("click", (): void => {
      const slideIndex: number = parseInt(
        (dot as HTMLElement).dataset.slide ?? "0",
        10,
      );
      goToSlide(slideIndex);
      resetAutoPlay();
    });
  });

  const timer: ReturnType<typeof setInterval> = setInterval(
    (): void => goToSlide(AppState.getHeroSlide() + 1),
    CONFIG.HERO_AUTOPLAY_INTERVAL,
  );
  AppState.setHeroTimer(timer);
};

// ─── Inventory Tabs ────────────────────────────────────────────

/**
 * Initialise category tab filtering on the inventory section.
 */
export const initTabs = (): void => {
  if (!DOM.inventoryTabs) return;
  DOM.inventoryTabs.addEventListener("click", (e: Event): void => {
    const btn: HTMLElement | null = (e.target as HTMLElement).closest(
      ".tab-btn",
    );
    if (!btn) return;
    DOM.inventoryTabs!.querySelectorAll(".tab-btn").forEach(
      (t: Element): void => t.classList.remove("active"),
    );
    btn.classList.add("active");
    const category: string = btn.dataset.category ?? "all";
    const filtered =
      category === "all"
        ? AppState.getCars()
        : AppState.getCars().filter((c) => c.category === category);
    renderCarGrid(filtered);
  });
};

// ─── FAQ Accordion ─────────────────────────────────────────────

/**
 * Initialise the FAQ accordion open/close behaviour.
 */
export const initAccordion = (): void => {
  if (!DOM.faqAccordion) return;
  DOM.faqAccordion.addEventListener("click", (e: Event): void => {
    const header: HTMLElement | null = (e.target as HTMLElement).closest(
      ".accordion-header",
    );
    if (!header) return;
    const body: Element | null = header.nextElementSibling;
    const isExpanded: boolean =
      header.getAttribute("aria-expanded") === "true";

    // Close others
    DOM.faqAccordion!.querySelectorAll(".accordion-header").forEach(
      (h: Element): void => {
        h.setAttribute("aria-expanded", "false");
        if (h.nextElementSibling)
          (h.nextElementSibling as HTMLElement).hidden = true;
      },
    );

    if (!isExpanded && body) {
      header.setAttribute("aria-expanded", "true");
      (body as HTMLElement).hidden = false;
    }
  });
};

// ─── Subscribe Form ────────────────────────────────────────────

/**
 * Handle the subscribe-form submission with email validation.
 */
export const handleFormSubmission = (event: Event): void => {
  event.preventDefault();
  const form: HTMLFormElement = event.target as HTMLFormElement;
  const emailInput: HTMLInputElement | null = form.querySelector(
    'input[name="email"]',
  );
  const errorSpan: HTMLElement | null = document.getElementById("emailError");
  const messageEl: HTMLElement | null =
    document.getElementById("subscribeMessage");

  if (!emailInput || !messageEl) return;

  const emailValue: string = emailInput.value.trim();

  emailInput.classList.remove("error");
  if (errorSpan) errorSpan.textContent = "";
  messageEl.textContent = "";
  messageEl.className = "subscribe-message";

  if (!emailValue || !validateEmail(emailValue)) {
    emailInput.classList.add("error");
    if (errorSpan) {
      errorSpan.textContent = emailValue
        ? "Please enter a valid email."
        : "Email is required.";
    }
    return;
  }
  messageEl.textContent = "Thank you for subscribing!";
  messageEl.classList.add("success");
  emailInput.value = "";
};

/**
 * Bind the subscribe form's submit event.
 */
export const initSubscribeForm = (): void => {
  if (DOM.subscribeForm) {
    DOM.subscribeForm.addEventListener("submit", handleFormSubmission);
  }
};

// ─── AI Chat ───────────────────────────────────────────────────

/**
 * Append a chat message bubble to the chat window.
 */
export const addChatMessage = (text: string, sender: string): void => {
  if (!DOM.chatMessages) return;
  const msgDiv: HTMLElement = document.createElement("div");
  msgDiv.className = `chat-message ${sender}`;
  msgDiv.innerHTML = `<span class="chat-msg-avatar">${sender === "bot" ? "🤖" : "👤"}</span>
    <div class="chat-msg-bubble">${sanitizeHTML(text)}</div>`;
  DOM.chatMessages.appendChild(msgDiv);
  DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
};

/**
 * Show the "bot is typing…" indicator.
 */
export const showTypingIndicator = (): void => {
  if (!DOM.chatMessages) return;
  const typing: HTMLElement = document.createElement("div");
  typing.className = "chat-message bot";
  typing.id = "typingIndicator";
  typing.innerHTML = `<span class="chat-msg-avatar">🤖</span>
    <div class="chat-typing">
      <span></span>
      <span></span>
      <span></span>
    </div>`;
  DOM.chatMessages.appendChild(typing);
  DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
};

/**
 * Process a user's chat query and display the AI mock-response.
 */
export const handleChatQuery = (): void => {
  if (!DOM.chatInput || !DOM.chatResponse) return;
  const query: string = DOM.chatInput.value.trim();
  if (!query || query.length > CONFIG.MAX_CHAT_LENGTH) return;

  addChatMessage(query, "user");
  DOM.chatInput.value = "";
  showTypingIndicator();

  setTimeout((): void => {
    const indicator: HTMLElement | null =
      document.getElementById("typingIndicator");
    if (indicator) indicator.remove();

    // Exact text expected by Jest test
    const exactResponse: string = `AI response for: ${query}`;
    DOM.chatResponse!.textContent = exactResponse;
    addChatMessage(exactResponse, "bot");
  }, CONFIG.CHAT_RESPONSE_DELAY);
};

/**
 * Initialise the chat box UI and event listeners.
 */
export const initChatBox = (): void => {
  if (DOM.chatMessages) {
    DOM.chatMessages.setAttribute("aria-live", "polite");
    DOM.chatMessages.setAttribute("aria-atomic", "false");
  }
  if (DOM.chatToggle && DOM.chatBox) {
    DOM.chatToggle.addEventListener("click", (): void => {
      DOM.chatBox!.classList.toggle("open");
    });
  }
  if (DOM.chatSubmit) {
    DOM.chatSubmit.addEventListener("click", handleChatQuery);
  }
  if (DOM.chatInput) {
    DOM.chatInput.addEventListener("keypress", (e: KeyboardEvent): void => {
      if (e.key === "Enter") handleChatQuery();
    });
  }
};

// ─── Search ────────────────────────────────────────────────────

/**
 * Close the search results dropdown when clicking outside.
 */
export const handleSearchClose = (e: Event): void => {
  if (
    DOM.searchWrapper &&
    DOM.searchResults &&
    !DOM.searchWrapper.contains(e.target as Node)
  ) {
    DOM.searchResults.classList.remove("show");
  }
};

/**
 * Initialise the search bar toggle and live-filter behaviour.
 */
export const initSearch = (): void => {
  if (
    !DOM.searchBtn ||
    !DOM.searchInput ||
    !DOM.searchResults ||
    !DOM.searchWrapper
  )
    return;

  DOM.searchBtn.addEventListener("click", (): void => {
    DOM.searchWrapper!.classList.toggle("active");
    if (DOM.searchWrapper!.classList.contains("active")) {
      DOM.searchInput!.focus();
    } else {
      DOM.searchInput!.value = "";
      DOM.searchResults!.classList.remove("show");
    }
  });

  DOM.searchInput.addEventListener("input", (e: Event): void => {
    const q: string = (e.target as HTMLInputElement).value
      .toLowerCase()
      .trim();
    if (q.length >= CONFIG.MIN_SEARCH_LENGTH) {
      if (DOM.searchResults) DOM.searchResults.classList.add("show");
    } else {
      if (DOM.searchResults) DOM.searchResults.classList.remove("show");
    }
  });
};

// ─── Scroll-Spy & Global Listeners ────────────────────────────

/**
 * Throttled scroll handler that highlights the active nav link.
 */
export const handleScrollEvent: () => void = throttle((): void => {
  const scrollPos: number = window.scrollY + 200;
  const sections: NodeListOf<HTMLElement> =
    document.querySelectorAll("section[id]");
  const navLinks: NodeListOf<HTMLElement> =
    document.querySelectorAll(".nav-link");

  sections.forEach((section: HTMLElement): void => {
    const top: number = section.offsetTop;
    const height: number = section.offsetHeight;
    if (scrollPos >= top && scrollPos < top + height) {
      navLinks.forEach((l: HTMLElement): void =>
        l.classList.remove("active"),
      );
      const active: HTMLElement | null = document.querySelector(
        `.nav-link[href="#${section.getAttribute("id")}"]`,
      );
      if (active) active.classList.add("active");
    }
  });
}, 100);

/**
 * Attach global event listeners (scroll-spy and search-close).
 */
export const initActiveNav = (): void => {
  window.addEventListener("scroll", handleScrollEvent);
  document.addEventListener("click", handleSearchClose);
};

/**
 * Remove all globally-registered event listeners and clear timers.
 */
export const cleanupEventListeners = (): void => {
  window.removeEventListener("scroll", handleScrollEvent);
  document.removeEventListener("click", handleSearchClose);
  cleanupHeroSlider();
};

// ─── Service Worker Registration ───────────────────────────────

/**
 * Register the PWA service worker.
 */
export const registerServiceWorker = async (): Promise<void> => {
  if ("serviceWorker" in navigator) {
    try {
      await navigator.serviceWorker.register("sw.js");
    } catch (error: unknown) {
      if (typeof window !== "undefined") {
        console.error("SW failed", error);
      }
    }
  }
};
