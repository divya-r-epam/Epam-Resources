import type { Car, Blog, FaqItem, LoadedData, DataLoadError } from "./types";

/**
 * Fetch and parse a JSON resource with generic type safety.
 * Throws a DataLoadError on failure instead of silently returning empty data.
 *
 * @template T - The expected shape of each item in the JSON array.
 * @param url - The URL of the JSON resource to fetch.
 * @returns A typed array of parsed JSON data.
 */
export const fetchJsonData = async <T>(url: string): Promise<T[]> => {
  try {
    const response: Response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return (await response.json()) as T[];
  } catch (error: unknown) {
    const dataError: DataLoadError = Object.assign(
      new Error(`Failed to fetch ${url}`),
      { resource: url, originalError: error }
    );
    throw dataError;
  }
};

/**
 * Load all application data (cars, blogs, FAQ) in parallel.
 * Uses generic type parameters to avoid unnecessary type assertions.
 */
export const loadAllData = async (): Promise<LoadedData> => {
  const [cars, blogs, faq] = await Promise.all([
    fetchJsonData<Car>("data/cars.json"),
    fetchJsonData<Blog>("data/blogs.json"),
    fetchJsonData<FaqItem>("data/faq.json"),
  ]);
  return { cars, blogs, faq };
};
