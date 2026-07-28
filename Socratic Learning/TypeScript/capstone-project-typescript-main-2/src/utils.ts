/**
 * Throttle a function so it fires at most once every `delay` milliseconds.
 */
export const throttle = <T extends (...args: unknown[]) => void>(
  func: T,
  delay: number,
): ((...args: Parameters<T>) => void) => {
  let lastCall: number = 0;
  return (...args: Parameters<T>): void => {
    const now: number = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      func(...args);
    }
  };
};

/**
 * Escape HTML-special characters to prevent XSS when inserting user content.
 */
export const sanitizeHTML = (str: string): string => {
  const temp: HTMLElement = document.createElement("div");
  temp.textContent = str;
  return temp.innerHTML;
};

/**
 * Format a numeric price value as a US-dollar currency string.
 */
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
};

/**
 * Validate an email address against a simple regex.
 */
export const validateEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
