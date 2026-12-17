/**
 * wa.me wants the number in international digits only. The shop stores it
 * the local way (0790205333); Jordan is +962.
 */
export const waNumber = (phone: string | null | undefined): string => {
    let digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.startsWith('0')) digits = `962${digits.slice(1)}`;
    return digits;
};

export const waLink = (phone: string | null | undefined, text: string): string | null => {
    const n = waNumber(phone);
    return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : null;
};
