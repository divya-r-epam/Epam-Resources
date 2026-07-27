import type { Car, Blog, FaqItem } from "./types";
import { sanitizeHTML, formatPrice } from "./utils";
import { DOM } from "./dom";

// ─── Car Cards ─────────────────────────────────────────────────

/**
 * Create a single car-card DOM element.
 */
export const createCarCard = (car: Car, index: number): HTMLElement => {
  const card: HTMLElement = document.createElement("article");
  card.className = "car-card";
  card.style.animationDelay = `${index * 0.1}s`;
  const badge: string = car.featured
    ? '<span class="car-card-badge">Featured</span>'
    : "";
  card.innerHTML = `
    <div class="car-card-image">
      <img src="${sanitizeHTML(car.image)}" alt="${sanitizeHTML(car.name)}" loading="lazy">
      ${badge}
    </div>
    <div class="car-card-body">
      <h3>${sanitizeHTML(car.name)}</h3>
      <div class="car-price">${formatPrice(car.price)}</div>
      <p class="car-desc">${sanitizeHTML(car.description)}</p>
      <div class="car-specs">
        <div class="car-spec">
          <span class="car-spec-label">Engine</span>
          <span class="car-spec-value">${sanitizeHTML(car.engine)}</span>
        </div>
        <div class="car-spec">
          <span class="car-spec-label">Power</span>
          <span class="car-spec-value">${car.horsepower} HP</span>
        </div>
        <div class="car-spec">
          <span class="car-spec-label">Year</span>
          <span class="car-spec-value">${car.year}</span>
        </div>
        <div class="car-spec">
          <span class="car-spec-label">Transmission</span>
          <span class="car-spec-value">${sanitizeHTML(car.transmission)}</span>
        </div>
      </div>
    </div>
  `;
  return card;
};

/**
 * Render the car inventory grid.
 */
export const renderCarGrid = (cars: Car[]): void => {
  if (!DOM.carGrid) return;
  DOM.carGrid.innerHTML = "";
  cars.forEach((car: Car, idx: number): void => {
    DOM.carGrid!.appendChild(createCarCard(car, idx));
  });
};

// ─── Blog Slider ───────────────────────────────────────────────

/**
 * Render blog article cards inside the blog slider.
 */
export const renderBlogSlider = (blogs: Blog[]): void => {
  if (!DOM.blogSlider) return;
  DOM.blogSlider.innerHTML = "";
  blogs.forEach((blog: Blog): void => {
    const card: HTMLElement = document.createElement("article");
    card.className = "blog-card";
    card.innerHTML = `
      <div class="blog-card-image">
        <img src="${sanitizeHTML(blog.image)}" 
             alt="${sanitizeHTML(blog.title)}" 
             loading="lazy">
      </div>
      <div class="blog-card-body">
        <div class="blog-card-meta">
          <span>${sanitizeHTML(blog.category)}</span>
        </div>
        <h3>${sanitizeHTML(blog.title)}</h3>
        <p>${sanitizeHTML(blog.excerpt)}</p>
      </div>`;
    DOM.blogSlider!.appendChild(card);
  });
};

// ─── FAQ Accordion ─────────────────────────────────────────────

/**
 * Render FAQ accordion items.
 */
export const renderFaqAccordion = (faqs: FaqItem[]): void => {
  if (!DOM.faqAccordion) return;
  DOM.faqAccordion.innerHTML = "";
  faqs.forEach((faq: FaqItem, index: number): void => {
    const item: HTMLElement = document.createElement("div");
    item.className = "accordion-item";
    item.innerHTML = `
      <button class="accordion-header" 
              aria-expanded="false" 
              aria-controls="accordion-panel-${index}" 
              id="accordion-header-${index}">
        <span>${sanitizeHTML(faq.question)}</span>
        <span class="accordion-icon" aria-hidden="true">+</span>
      </button>
      <div class="accordion-body" 
           id="accordion-panel-${index}" 
           role="region" 
           aria-labelledby="accordion-header-${index}" hidden>
        <p>${sanitizeHTML(faq.answer)}</p>
      </div>`;
    DOM.faqAccordion!.appendChild(item);
  });
};

// ─── Render All ────────────────────────────────────────────────

import { AppState } from "./state";

/**
 * Re-render every dynamic section from the current application state.
 */
export const renderAllSections = (): void => {
  renderCarGrid(AppState.getCars());
  renderBlogSlider(AppState.getBlogs());
  renderFaqAccordion(AppState.getFaq());
};
