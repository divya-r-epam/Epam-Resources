/**
 * Central data store — shared mutable state for all modules.
 */

// Type definitions for store data
export interface Tour {
    id: string;
    title: string;
    description: string;
    price: number;
    duration: string;
    rating: number;
    image: string;
    location: string;
    category: string;
}

export interface Blog {
    id: string;
    title: string;
    excerpt: string;
    content: string;
    author: string;
    date: string;
    image: string;
    category: string;
}

export interface Destination {
    name: string;
    tours: number;
    image: string;
}

export interface AllDestination {
    name: string;
    tours: number;
    activities: number;
    image: string;
    category: DestinationCategory;
    duration: DestinationDuration;
    rating: DestinationRating;
    price: DestinationPrice;
}

export interface Spot {
    id: string;
    name: string;
    description: string;
    image: string;
    location: string;
    tours: number;
    activities: number;
    category?: string; // For filtering
    duration?: string; // For filtering
    rating?: number; // For filtering
    priceTier?: string; // For filtering: 'budget', 'mid', 'luxury'
}

export interface Testimonial {
    id: string;
    name: string;
    text: string;
    rating: number;
    image: string;
    location: string;
}

export type DestinationCategory = 'all' | 'adventure' | 'cultural' | 'nature' | 'urban';
export type DestinationDuration = 'all' | '1-3' | '4-7' | '8+';
export type DestinationRating = 'all' | '2' | '3' | '4' | '5';
export type DestinationPrice = 'all' | 'budget' | 'mid' | 'luxury';

export interface DestinationFilters {
    category: DestinationCategory;
    duration: DestinationDuration;
    rating: DestinationRating;
    price: DestinationPrice;
}

export interface HeroDestinationFilters {
    location: string;
    category: string;
}

export interface Store {
    tours: Tour[];
    blogs: Blog[];
    destinations: Destination[];
    spots: Spot[];
    testimonials: Testimonial[];
    allDestinations: AllDestination[];
    allDestinationFilters: DestinationFilters;
    heroDestinationFilters: HeroDestinationFilters;
}

export const store: Store = {
    tours: [],
    blogs: [],
    destinations: [],
    spots: [],
    testimonials: [],
    allDestinations: [],
    allDestinationFilters: {
        category: 'all',
        duration: 'all',
        rating: 'all',
        price: 'all',
    },
    heroDestinationFilters: {
        location: '',
        category: '',
    },
};
