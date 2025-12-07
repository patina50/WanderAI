import { format, addDays, parseISO } from 'date-fns';

// Format date to readable string
export function formatDate(date: string | Date, formatStr: string = 'MMM dd, yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, formatStr);
}

// Generate date range for trip
export function generateDateRange(startDate: string, duration: number): string[] {
  const dates: string[] = [];
  const start = parseISO(startDate);
  
  for (let i = 0; i < duration; i++) {
    dates.push(format(addDays(start, i), 'yyyy-MM-dd'));
  }
  
  return dates;
}

// Truncate text
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

// Generate trip name from destination and dates
export function generateTripName(destination: string, startDate: string): string {
  const formattedDate = formatDate(startDate, 'MMM yyyy');
  return `${destination} - ${formattedDate}`;
}

// Format currency
export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

// Validate form data
export function validateTripFormData(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.destination || data.destination.trim().length < 2) {
    errors.push('Destination is required');
  }

  if (!data.origin || data.origin.trim().length < 2) {
    errors.push('Origin is required');
  }

  if (!data.passport_country) {
    errors.push('Passport country is required');
  }

  if (!data.start_date) {
    errors.push('Start date is required');
  } else {
    const startDate = new Date(data.start_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (startDate < today) {
      errors.push('Start date must be in the future');
    }
  }

  if (!data.duration || data.duration < 1 || data.duration > 30) {
    errors.push('Duration must be between 1 and 30 days');
  }

  if (!data.budget_level || !['budget', 'moderate', 'luxury'].includes(data.budget_level)) {
    errors.push('Invalid budget level');
  }

  if (!data.travelers || !['solo', 'couple', 'family', 'friends'].includes(data.travelers)) {
    errors.push('Invalid traveler type');
  }

  if (!data.travel_style || !['relaxed', 'fast-paced', 'balanced'].includes(data.travel_style)) {
    errors.push('Invalid travel style');
  }

  if (!data.interests || !Array.isArray(data.interests) || data.interests.length === 0) {
    errors.push('At least one interest is required');
  }

  if (!data.transport_types || !Array.isArray(data.transport_types) || data.transport_types.length === 0) {
    errors.push('At least one transport type is required');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// Sleep utility for retries
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Retry async function
export async function retryAsync<T>(
  fn: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 0) throw error;
    await sleep(delay);
    return retryAsync(fn, retries - 1, delay * 2);
  }
}

// Get currency symbol from country
export function getCurrencySymbol(country: string): string {
  // Extract country from "City, Country" format if present
  let searchCountry = country;
  if (country.includes(',')) {
    const parts = country.split(',');
    searchCountry = parts[parts.length - 1].trim(); // Get last part (country)
  }
  
  const normalized = searchCountry.toLowerCase();
  
  const currencyMap: { [key: string]: string } = {
    // Americas
    'united states': '$', 'usa': '$', 'us': '$', 'america': '$',
    'canada': 'C$',
    'brazil': 'R$',
    'mexico': 'MX$',
    'argentina': 'AR$',
    'chile': 'CLP',
    'colombia': 'COL$',
    'peru': 'S/',
    
    // Europe - Euro countries
    'germany': '€', 'france': '€', 'spain': '€', 'italy': '€',
    'netherlands': '€', 'belgium': '€', 'austria': '€', 'ireland': '€',
    'portugal': '€', 'greece': '€', 'finland': '€', 'luxembourg': '€',
    
    // Europe - Other
    'united kingdom': '£', 'uk': '£', 'england': '£', 'britain': '£',
    'switzerland': 'CHF',
    'sweden': 'kr', 'norway': 'kr', 'denmark': 'kr',
    'poland': 'zł',
    'czech republic': 'Kč', 'czechia': 'Kč',
    'hungary': 'Ft',
    'turkey': '₺',
    'russia': '₽',
    
    // Asia
    'japan': '¥', 'china': '¥',
    'india': '₹',
    'south korea': '₩', 'korea': '₩',
    'thailand': '฿',
    'vietnam': '₫',
    'indonesia': 'Rp',
    'malaysia': 'RM',
    'singapore': 'S$',
    'philippines': '₱',
    
    // Middle East
    'uae': 'AED', 'dubai': 'AED', 'united arab emirates': 'AED',
    'saudi arabia': 'SAR',
    'israel': '₪',
    
    // Africa
    'egypt': 'EGP', 'cairo': 'EGP',
    'south africa': 'R', 'cape town': 'R', 'johannesburg': 'R',
    'nigeria': '₦', 'lagos': '₦', 'abuja': '₦',
    'kenya': 'KSh', 'nairobi': 'KSh',
    'ghana': 'GH₵', 'accra': 'GH₵',
    
    // Oceania
    'australia': 'A$',
    'new zealand': 'NZ$',
  };
  
  // Try exact match first
  if (currencyMap[normalized]) {
    return currencyMap[normalized];
  }
  
  // Try partial match
  for (const [key, symbol] of Object.entries(currencyMap)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return symbol;
    }
  }

  // Try to match any part of the string for custom entries
  const words = normalized.split(/[,\s]+/);
  for (const word of words) {
    if (currencyMap[word]) {
      return currencyMap[word];
    }
  }
  
  return '$'; // Default
}
