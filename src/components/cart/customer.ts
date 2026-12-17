import { emptyOrderForm, type OrderForm } from '@/lib/orderForm';

/** The shopper's details, kept in this browser for the next order. */
const KEY = 'tayf-customer';

export const recallCustomer = (): OrderForm => {
    try {
        return { ...emptyOrderForm(), ...JSON.parse(localStorage.getItem(KEY) || '{}'), notes: '' };
    } catch {
        return emptyOrderForm();
    }
};

export const rememberCustomer = (f: OrderForm) => {
    const { notes: _notes, ...keep } = f;
    localStorage.setItem(KEY, JSON.stringify(keep));
};

/** One key per submission, so a double tap or a retry makes one order. */
export const newOrderKey = () => crypto.randomUUID().replace(/-/g, '');
