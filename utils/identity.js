import { v4 as uuidv4 } from 'uuid';

const IDENTITY_KEY = 'my_trade_journal_identity';

export const getIdentity = () => {
    if (typeof window === 'undefined') return null;

    let identity = localStorage.getItem(IDENTITY_KEY);
    if (!identity) {
        identity = uuidv4();
        localStorage.setItem(IDENTITY_KEY, identity);
    }
    return identity;
};
