/**
 * The shapes the store API answers with (POS-be docs/API_DOCS.md, "Storefront
 * (Public)" and "Storefront bundles"). Only what this site reads.
 */
export interface Localized {
    ar: string;
    en?: string;
}

export interface ImageVariant {
    url: string;
    width: number;
    height: number;
}

export interface ProductImage {
    imageId: string;
    sortOrder: number;
    variants: { thumb?: ImageVariant; card?: ImageVariant; full?: ImageVariant };
}

export interface Company {
    _id: string;
    name: Localized;
    slug?: string;
    Image?: string;
}

export interface Category {
    _id: string;
    slug: string;
    name: Localized;
}

export interface ProductNote {
    _id: string;
    position: 'top' | 'heart' | 'base';
    name: Localized;
    scentFamily?: string;
    image?: string;
}

export interface ProductAccord {
    _id: string;
    name: Localized;
    slug: string;
    color: string;
    strength: number;
}

export interface StoreProduct {
    _id: string;
    displayName?: Localized;
    description?: Localized;
    label?: string;
    labelKind?: string;
    originalPrice?: number;
    currentPrice: number;
    inStock: boolean;
    maxOrderable?: number;
    product: {
        _id: string;
        slug?: string;
        name: Localized;
        gender?: 'men' | 'women' | 'unisex';
        amplitude?: number;
        category?: Category | null;
        company?: Company | null;
        images?: ProductImage[];
        photos?: { url: string }[];
        photo?: string;
        concentration?: string | null;
        longevity?: string | null;
        sillage?: string | null;
        inspiredBy?: { name?: string; house?: string } | null;
        families?: string[];
        seasons?: string[];
        occasions?: string[];
        notes?: ProductNote[];
        accords?: ProductAccord[];
    };
}

export interface FacetCount {
    value: string;
    count: number;
}

export interface Facets {
    companies: (Company & { count: number })[];
    categories: (Category & { count: number })[];
    genders: { men: number; women: number; unisex: number };
    accords: { slug: string; name: Localized; color: string; count: number }[];
    price: { min: number; max: number } | null;
    families: FacetCount[];
    seasons: FacetCount[];
    occasions: FacetCount[];
    concentrations: FacetCount[];
}

export interface ProductList {
    items: StoreProduct[];
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
    category: Category | null;
    facets?: Facets;
}

export interface PaymentMethod {
    kind: 'cliq' | 'wallet';
    label?: string;
    alias?: string;
    bankName?: string;
    accountName?: string;
}

export interface StoreInfo {
    slug: string;
    name: Localized;
    logo?: string;
    themeColor?: string;
    currency?: string;
    whatsapp?: string | null;
    theme: {
        preset?: string;
        colors?: Partial<Record<'bg' | 'surface' | 'ink' | 'muted' | 'border' | 'accent' | 'accentInk', string>>;
        logo?: { light?: string; dark?: string; favicon?: string };
        contact?: { phone?: string; whatsapp?: string; instagram?: string; address?: string; hours?: string; mapUrl?: string };
        product?: { description?: 'full' | 'clamp' | 'hidden'; descriptionLines?: number; notes?: boolean; accords?: boolean; related?: boolean };
    };
    payment: { cashEnabled: boolean; transferEnabled: boolean; methods: PaymentMethod[]; instructions?: Localized };
    delivery: { fee: number; freeOver: number | null };
    languages: ('ar' | 'en')[];
    categories: Category[];
}

export interface HomeSection {
    key: string;
    type: string;
    heading?: Localized;
    props: Record<string, unknown> & { products?: StoreProduct[] };
}

export interface StoreHome {
    version?: number;
    sections: HomeSection[];
}

export interface BundleTier {
    count: number;
    price: number;
    freeDelivery: boolean;
}

export interface Bundle {
    _id: string;
    name: Localized;
    description: Localized;
    image: string;
    tiers: BundleTier[];
    products: StoreProduct[];
}

export interface CartQuote {
    lines: { productId: string; name: string; quantity: number; unitPrice: number; lineTotal: number }[];
    subtotal: number;
    bundleDiscount: number;
    applied: { bundleId: string; name: Localized; count: number; price: number; saved: number; units: string[] }[];
    total: number;
    deliveryFee: number;
    grandTotal: number;
}

export interface PlacedOrder {
    order: { _id: string; total: number; deliveryFee: number; grandTotal: number; state: string; createdAt: string };
    whatsapp: { link: string | null; text: string };
}
