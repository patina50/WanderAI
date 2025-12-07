'use client';

import { useState, useEffect } from 'react';

interface GeolocationData {
  country: string;
  city: string;
  currency: string;
  currencySymbol: string;
  loading: boolean;
  error: string | null;
}

export function useGeolocation(): GeolocationData {
  const [geoData, setGeoData] = useState<GeolocationData>({
    country: '',
    city: '',
    currency: '',
    currencySymbol: '$',
    loading: true,
    error: null,
  });

  useEffect(() => {
    async function detectLocation() {
      try {
        // Try multiple geolocation APIs for reliability
        const response = await fetch('https://ipapi.co/json/');
        
        if (response.ok) {
          const data = await response.json();
          
          // Map country to currency
          const currencyMap: { [key: string]: { currency: string; symbol: string } } = {
            'NG': { currency: 'NGN', symbol: '₦' },
            'GB': { currency: 'GBP', symbol: '£' },
            'US': { currency: 'USD', symbol: '$' },
            'CA': { currency: 'CAD', symbol: 'C$' },
            'AU': { currency: 'AUD', symbol: 'A$' },
            'NZ': { currency: 'NZD', symbol: 'NZ$' },
            'DE': { currency: 'EUR', symbol: '€' },
            'FR': { currency: 'EUR', symbol: '€' },
            'IT': { currency: 'EUR', symbol: '€' },
            'ES': { currency: 'EUR', symbol: '€' },
            'NL': { currency: 'EUR', symbol: '€' },
            'BE': { currency: 'EUR', symbol: '€' },
            'AT': { currency: 'EUR', symbol: '€' },
            'IE': { currency: 'EUR', symbol: '€' },
            'PT': { currency: 'EUR', symbol: '€' },
            'GR': { currency: 'EUR', symbol: '€' },
            'FI': { currency: 'EUR', symbol: '€' },
            'JP': { currency: 'JPY', symbol: '¥' },
            'CN': { currency: 'CNY', symbol: '¥' },
            'IN': { currency: 'INR', symbol: '₹' },
            'KR': { currency: 'KRW', symbol: '₩' },
            'TH': { currency: 'THB', symbol: '฿' },
            'VN': { currency: 'VND', symbol: '₫' },
            'ID': { currency: 'IDR', symbol: 'Rp' },
            'MY': { currency: 'MYR', symbol: 'RM' },
            'SG': { currency: 'SGD', symbol: 'S$' },
            'PH': { currency: 'PHP', symbol: '₱' },
            'AE': { currency: 'AED', symbol: 'AED' },
            'SA': { currency: 'SAR', symbol: 'SAR' },
            'IL': { currency: 'ILS', symbol: '₪' },
            'EG': { currency: 'EGP', symbol: 'EGP' },
            'ZA': { currency: 'ZAR', symbol: 'R' },
            'KE': { currency: 'KES', symbol: 'KSh' },
            'GH': { currency: 'GHS', symbol: 'GH₵' },
            'CH': { currency: 'CHF', symbol: 'CHF' },
            'SE': { currency: 'SEK', symbol: 'kr' },
            'NO': { currency: 'NOK', symbol: 'kr' },
            'DK': { currency: 'DKK', symbol: 'kr' },
            'PL': { currency: 'PLN', symbol: 'zł' },
            'CZ': { currency: 'CZK', symbol: 'Kč' },
            'HU': { currency: 'HUF', symbol: 'Ft' },
            'TR': { currency: 'TRY', symbol: '₺' },
            'RU': { currency: 'RUB', symbol: '₽' },
            'BR': { currency: 'BRL', symbol: 'R$' },
            'MX': { currency: 'MXN', symbol: 'MX$' },
            'AR': { currency: 'ARS', symbol: 'AR$' },
            'CL': { currency: 'CLP', symbol: 'CLP' },
            'CO': { currency: 'COP', symbol: 'COL$' },
            'PE': { currency: 'PEN', symbol: 'S/' },
          };

          const countryCode = data.country_code;
          const currencyInfo = currencyMap[countryCode] || { currency: 'USD', symbol: '$' };
          
          setGeoData({
            country: data.country_name || '',
            city: data.city || '',
            currency: currencyInfo.currency,
            currencySymbol: currencyInfo.symbol,
            loading: false,
            error: null,
          });
        } else {
          throw new Error('Geolocation API failed');
        }
      } catch (error) {
        console.error('Geolocation detection failed:', error);
        
        // Fallback: Try to detect from browser timezone
        try {
          const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
          const fallbackCurrency = getTimezoneBasedCurrency(timezone);
          
          setGeoData({
            country: 'Unknown',
            city: 'Unknown',
            currency: fallbackCurrency.currency,
            currencySymbol: fallbackCurrency.symbol,
            loading: false,
            error: 'Using timezone-based detection',
          });
        } catch (tzError) {
          // Final fallback to USD
          setGeoData({
            country: 'Unknown',
            city: 'Unknown',
            currency: 'USD',
            currencySymbol: '$',
            loading: false,
            error: 'Could not detect location, defaulting to USD',
          });
        }
      }
    }

    detectLocation();
  }, []);

  return geoData;
}

function getTimezoneBasedCurrency(timezone: string): { currency: string; symbol: string } {
  const timezoneMap: { [key: string]: { currency: string; symbol: string } } = {
    'Africa/Lagos': { currency: 'NGN', symbol: '₦' },
    'Europe/London': { currency: 'GBP', symbol: '£' },
    'America/New_York': { currency: 'USD', symbol: '$' },
    'America/Los_Angeles': { currency: 'USD', symbol: '$' },
    'America/Chicago': { currency: 'USD', symbol: '$' },
    'Europe/Paris': { currency: 'EUR', symbol: '€' },
    'Europe/Berlin': { currency: 'EUR', symbol: '€' },
    'Europe/Rome': { currency: 'EUR', symbol: '€' },
    'Europe/Madrid': { currency: 'EUR', symbol: '€' },
    'Asia/Tokyo': { currency: 'JPY', symbol: '¥' },
    'Asia/Shanghai': { currency: 'CNY', symbol: '¥' },
    'Asia/Dubai': { currency: 'AED', symbol: 'AED' },
    'Asia/Singapore': { currency: 'SGD', symbol: 'S$' },
    'Asia/Hong_Kong': { currency: 'HKD', symbol: 'HK$' },
    'Australia/Sydney': { currency: 'AUD', symbol: 'A$' },
    'Pacific/Auckland': { currency: 'NZD', symbol: 'NZ$' },
  };

  return timezoneMap[timezone] || { currency: 'USD', symbol: '$' };
}
