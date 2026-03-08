import React, { createContext, useContext, useState, useCallback } from 'react';

export interface CurrencyOption {
  code: string;
  symbol: string;
  name: string;
  locale: string;
}

export const currencies: CurrencyOption[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
  { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE' },
  { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', locale: 'ja-JP' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', locale: 'en-AU' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', locale: 'en-CA' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', locale: 'de-CH' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', locale: 'ar-AE' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', locale: 'en-SG' },
];

interface CurrencyContextType {
  currency: CurrencyOption;
  setCurrency: (code: string) => void;
  formatCurrency: (amount: number, compact?: boolean) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<CurrencyOption>(() => {
    const stored = localStorage.getItem('insurevisor_currency');
    if (stored) {
      const found = currencies.find(c => c.code === stored);
      if (found) return found;
    }
    return currencies[0]; // USD default
  });

  const setCurrency = useCallback((code: string) => {
    const found = currencies.find(c => c.code === code);
    if (found) {
      setCurrencyState(found);
      localStorage.setItem('insurevisor_currency', code);
    }
  }, []);

  const formatCurrency = useCallback((amount: number, compact?: boolean) => {
    try {
      if (compact) {
        const abs = Math.abs(amount);
        if (abs >= 1_000_000) return `${currency.symbol}${(amount / 1_000_000).toFixed(1)}M`;
        if (abs >= 1_000) return `${currency.symbol}${(amount / 1_000).toFixed(0)}K`;
      }
      return new Intl.NumberFormat(currency.locale, {
        style: 'currency',
        currency: currency.code,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount);
    } catch {
      return `${currency.symbol}${amount.toLocaleString()}`;
    }
  }, [currency]);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
