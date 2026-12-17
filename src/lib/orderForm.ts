/**
 * The order form: who orders, where it goes, and how it is paid. Checked here
 * with Arabic messages before anything is sent; the server checks again.
 * The governorates are the server's own list (POS-be utils/governorates.js).
 */
export const GOVERNORATES = [
    { value: 'Amman', ar: 'عمّان', en: 'Amman' },
    { value: 'Irbid', ar: 'إربد', en: 'Irbid' },
    { value: 'Zarqa', ar: 'الزرقاء', en: 'Zarqa' },
    { value: 'Mafraq', ar: 'المفرق', en: 'Mafraq' },
    { value: 'Ajloun', ar: 'عجلون', en: 'Ajloun' },
    { value: 'Jerash', ar: 'جرش', en: 'Jerash' },
    { value: 'Madaba', ar: 'مأدبا', en: 'Madaba' },
    { value: 'Balqa', ar: 'البلقاء', en: 'Balqa' },
    { value: 'Karak', ar: 'الكرك', en: 'Karak' },
    { value: 'Tafileh', ar: 'الطفيلة', en: 'Tafileh' },
    { value: "Ma'an", ar: 'معان', en: "Ma'an" },
    { value: 'Aqaba', ar: 'العقبة', en: 'Aqaba' },
] as const;

export interface OrderForm {
    name: string;
    phone: string;
    city: string;
    area: string;
    street: string;
    notes: string;
    payment: 'cash' | 'cliq';
}

export const emptyOrderForm = (): OrderForm => ({ name: '', phone: '', city: '', area: '', street: '', notes: '', payment: 'cash' });

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** «+962 79 123 4567», «٠٧٩١٢٣٤٥٦٧» → «0791234567». Anything else is left as typed. */
export const normalisePhone = (raw: string): string => {
    let digits = raw.replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d))).replace(/\D/g, '');
    if (digits.startsWith('00962')) digits = `0${digits.slice(5)}`;
    else if (digits.startsWith('962')) digits = `0${digits.slice(3)}`;
    return /^07[789]\d{7}$/.test(digits) ? digits : raw.trim();
};

export const validateOrderForm = (f: OrderForm): { field: keyof OrderForm; message: string } | null => {
    if (!f.name.trim()) return { field: 'name', message: 'اكتب اسمك' };
    if (!/^07[789]\d{7}$/.test(normalisePhone(f.phone))) return { field: 'phone', message: 'رقم الواتساب غير صحيح، مثال 0791234567' };
    if (!GOVERNORATES.some((g) => g.value === f.city)) return { field: 'city', message: 'اختر المحافظة' };
    if (!f.area.trim() && !f.street.trim()) return { field: 'area', message: 'اكتب المنطقة أو العنوان' };
    return null;
};

/** The body of POST /orders. CliQ is a transfer named by the shop's method label. */
export const orderBody = (f: OrderForm, items: { productId: string; quantity: number }[], cliqService = 'CliQ') => ({
    items,
    customer: { name: f.name.trim(), phone: normalisePhone(f.phone) },
    address: { city: f.city, area: f.area.trim(), street: f.street.trim(), notes: f.notes.trim() },
    payment: f.payment === 'cliq' ? { method: 'transfer' as const, service: cliqService } : { method: 'cash' as const },
});
