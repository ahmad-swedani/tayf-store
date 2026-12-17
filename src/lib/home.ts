import type { HomeSection, Localized, StoreHome, StoreProduct } from './types';

/**
 * What the home page takes from the home page the shop composes in the POS
 * (GET /store/tayf/home): its hero slides, its hand-picked products and its
 * customers' testimonials. The rest of the home follows Oscar's fixed order
 * (spec section 10); anything the shop has not published falls back.
 */
export interface HeroSlide {
    image?: string;
    headline?: Localized;
    sub?: Localized;
    cta?: Localized;
    href?: string;
}

export interface Testimonial {
    name?: string;
    text?: Localized;
    rating?: number;
    avatar?: string;
}

const find = (home: StoreHome | undefined, type: string): HomeSection | undefined => home?.sections?.find((s) => s.type === type);

export const homeSections = (home: StoreHome | undefined) => {
    const hero = find(home, 'hero_slider');
    const featured = find(home, 'featured_products');
    const testimonials = find(home, 'testimonials');
    const slides = (hero?.props?.slides as HeroSlide[] | undefined) || [];
    const items = (testimonials?.props?.items as Testimonial[] | undefined) || [];
    return {
        hero: slides.length ? { slides } : undefined,
        featured: featured?.props?.products?.length ? featured.props.products : undefined,
        testimonials: items.length ? items : undefined,
    };
};

/** The composer's products when it has some, else the first six in stock. */
export const pickFeatured = (fromComposer: StoreProduct[] | undefined, items: StoreProduct[]): StoreProduct[] =>
    fromComposer && fromComposer.length ? fromComposer.slice(0, 6) : items.filter((p) => p.inStock).slice(0, 6);
