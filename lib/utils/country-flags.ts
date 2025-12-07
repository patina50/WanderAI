// Complete country code to flag emoji mapping
export const getCountryFlag = (countryName: string): string => {
  const flagMap: Record<string, string> = {
    // Major countries with full mapping
    'afghanistan': '🇦🇫', 'albania': '🇦🇱', 'algeria': '🇩🇿', 'andorra': '🇦🇩',
    'angola': '🇦🇴', 'argentina': '🇦🇷', 'armenia': '🇦🇲', 'australia': '🇦🇺',
    'austria': '🇦🇹', 'azerbaijan': '🇦🇿', 'bahamas': '🇧🇸', 'bahrain': '🇧🇭',
    'bangladesh': '🇧🇩', 'barbados': '🇧🇧', 'belarus': '🇧🇾', 'belgium': '🇧🇪',
    'belize': '🇧🇿', 'benin': '🇧🇯', 'bhutan': '🇧🇹', 'bolivia': '🇧🇴',
    'bosnia': '🇧🇦', 'botswana': '🇧🇼', 'brazil': '🇧🇷', 'brunei': '🇧🇳',
    'bulgaria': '🇧🇬', 'burkina faso': '🇧🇫', 'burundi': '🇧🇮', 'cambodia': '🇰🇭',
    'cameroon': '🇨🇲', 'canada': '🇨🇦', 'cape verde': '🇨🇻', 'chad': '🇹🇩',
    'chile': '🇨🇱', 'china': '🇨🇳', 'colombia': '🇨🇴', 'congo': '🇨🇬',
    'costa rica': '🇨🇷', 'croatia': '🇭🇷', 'cuba': '🇨🇺', 'cyprus': '🇨🇾',
    'czech republic': '🇨🇿', 'czechia': '🇨🇿', 'denmark': '🇩🇰', 
    'dominican republic': '🇩🇴', 'ecuador': '🇪🇨', 'egypt': '🇪🇬',
    'el salvador': '🇸🇻', 'estonia': '🇪🇪', 'ethiopia': '🇪🇹', 'fiji': '🇫🇯',
    'finland': '🇫🇮', 'france': '🇫🇷', 'gabon': '🇬🇦', 'gambia': '🇬🇲',
    'georgia': '🇬🇪', 'germany': '🇩🇪', 'ghana': '🇬🇭', 'greece': '🇬🇷',
    'guatemala': '🇬🇹', 'guinea': '🇬🇳', 'haiti': '🇭🇹', 'honduras': '🇭🇳',
    'hong kong': '🇭🇰', 'hungary': '🇭🇺', 'iceland': '🇮🇸', 'india': '🇮🇳',
    'indonesia': '🇮🇩', 'iran': '🇮🇷', 'iraq': '🇮🇶', 'ireland': '🇮🇪',
    'israel': '🇮🇱', 'italy': '🇮🇹', 'jamaica': '🇯🇲', 'japan': '🇯🇵',
    'jordan': '🇯🇴', 'kazakhstan': '🇰🇿', 'kenya': '🇰🇪', 'kuwait': '🇰🇼',
    'kyrgyzstan': '🇰🇬', 'laos': '🇱🇦', 'latvia': '🇱🇻', 'lebanon': '🇱🇧',
    'libya': '🇱🇾', 'lithuania': '🇱🇹', 'luxembourg': '🇱🇺', 'madagascar': '🇲🇬',
    'malaysia': '🇲🇾', 'maldives': '🇲🇻', 'mali': '🇲🇱', 'malta': '🇲🇹',
    'mauritius': '🇲🇺', 'mexico': '🇲🇽', 'moldova': '🇲🇩', 'monaco': '🇲🇨',
    'mongolia': '🇲🇳', 'montenegro': '🇲🇪', 'morocco': '🇲🇦', 'mozambique': '🇲🇿',
    'myanmar': '🇲🇲', 'namibia': '🇳🇦', 'nepal': '🇳🇵', 'netherlands': '🇳🇱',
    'new zealand': '🇳🇿', 'nicaragua': '🇳🇮', 'niger': '🇳🇪', 'nigeria': '🇳🇬',
    'north korea': '🇰🇵', 'norway': '🇳🇴', 'oman': '🇴🇲', 'pakistan': '🇵🇰',
    'palestine': '🇵🇸', 'panama': '🇵🇦', 'paraguay': '🇵🇾', 'peru': '🇵🇪',
    'philippines': '🇵🇭', 'poland': '🇵🇱', 'portugal': '🇵🇹', 'qatar': '🇶🇦',
    'romania': '🇷🇴', 'russia': '🇷🇺', 'rwanda': '🇷🇼', 'saudi arabia': '🇸🇦',
    'senegal': '🇸🇳', 'serbia': '🇷🇸', 'singapore': '🇸🇬', 'slovakia': '🇸🇰',
    'slovenia': '🇸🇮', 'south africa': '🇿🇦', 'south korea': '🇰🇷', 'spain': '🇪🇸',
    'sri lanka': '🇱🇰', 'sudan': '🇸🇩', 'sweden': '🇸🇪', 'switzerland': '🇨🇭',
    'syria': '🇸🇾', 'taiwan': '🇹🇼', 'tanzania': '🇹🇿', 'thailand': '🇹🇭',
    'tunisia': '🇹🇳', 'turkey': '🇹🇷', 'uganda': '🇺🇬', 'ukraine': '🇺🇦',
    'united arab emirates': '🇦🇪', 'uae': '🇦🇪', 'dubai': '🇦🇪',
    'united kingdom': '🇬🇧', 'uk': '🇬🇧', 'england': '🇬🇧', 'britain': '🇬🇧',
    'scotland': '🏴󐁧󐁢󐁳󐁣󐁴󐁿', 'wales': '🏴󐁧󐁢󐁷󐁬󐁳󐁿',
    'united states': '🇺🇸', 'usa': '🇺🇸', 'us': '🇺🇸', 'america': '🇺🇸',
    'uruguay': '🇺🇾', 'uzbekistan': '🇺🇿', 'venezuela': '🇻🇪', 'vietnam': '🇻🇳',
    'yemen': '🇾🇪', 'zambia': '🇿🇲', 'zimbabwe': '🇿🇼',
    
    // City to country mappings
    'paris': '🇫🇷', 'lyon': '🇫🇷', 'marseille': '🇫🇷', 'nice': '🇫🇷',
    'london': '🇬🇧', 'manchester': '🇬🇧', 'liverpool': '🇬🇧', 'edinburgh': '🏴󐁧󐁢󐁳󐁣󐁴󐁿',
    'new york': '🇺🇸', 'los angeles': '🇺🇸', 'chicago': '🇺🇸', 'miami': '🇺🇸',
    'san francisco': '🇺🇸', 'boston': '🇺🇸', 'washington': '🇺🇸', 'seattle': '🇺🇸',
    'tokyo': '🇯🇵', 'osaka': '🇯🇵', 'kyoto': '🇯🇵', 'hiroshima': '🇯🇵',
    'beijing': '🇨🇳', 'shanghai': '🇨🇳', 'hong kong': '🇭🇰', 'macau': '🇲🇴',
    'toronto': '🇨🇦', 'vancouver': '🇨🇦', 'montreal': '🇨🇦', 'ottawa': '🇨🇦',
    'sydney': '🇦🇺', 'melbourne': '🇦🇺', 'brisbane': '🇦🇺', 'perth': '🇦🇺',
    'berlin': '🇩🇪', 'munich': '🇩🇪', 'frankfurt': '🇩🇪', 'hamburg': '🇩🇪',
    'rome': '🇮🇹', 'milan': '🇮🇹', 'venice': '🇮🇹', 'florence': '🇮🇹',
    'madrid': '🇪🇸', 'barcelona': '🇪🇸', 'seville': '🇪🇸', 'valencia': '🇪🇸',
    'amsterdam': '🇳🇱', 'rotterdam': '🇳🇱', 'the hague': '🇳🇱',
    'brussels': '🇧🇪', 'zurich': '🇨🇭', 'geneva': '🇨🇭', 'vienna': '🇦🇹',
    'copenhagen': '🇩🇰', 'stockholm': '🇸🇪', 'oslo': '🇳🇴', 'helsinki': '🇫🇮',
    'athens': '🇬🇷', 'istanbul': '🇹🇷', 'dubai': '🇦🇪', 'abu dhabi': '🇦🇪',
    'bangkok': '🇹🇭', 'singapore': '🇸🇬', 'kuala lumpur': '🇲🇾', 'manila': '🇵🇭',
    'delhi': '🇮🇳', 'mumbai': '🇮🇳', 'bangalore': '🇮🇳', 'kolkata': '🇮🇳',
    'seoul': '🇰🇷', 'busan': '🇰🇷', 'moscow': '🇷🇺', 'st petersburg': '🇷🇺',
    'rio de janeiro': '🇧🇷', 'sao paulo': '🇧🇷', 'brasilia': '🇧🇷',
    'mexico city': '🇲🇽', 'cancun': '🇲🇽', 'guadalajara': '🇲🇽',
    'cairo': '🇪🇬', 'cape town': '🇿🇦', 'johannesburg': '🇿🇦', 'nairobi': '🇰🇪',
  };
  
  // Extract country from "City, Country" format
  let searchText = countryName.toLowerCase().trim();
  
  // If it contains a comma, get the last part (usually the country)
  if (searchText.includes(',')) {
    const parts = searchText.split(',');
    // Try the last part first (country)
    const countryPart = parts[parts.length - 1].trim();
    if (flagMap[countryPart]) {
      return flagMap[countryPart];
    }
    // Then try the first part (city)
    const cityPart = parts[0].trim();
    if (flagMap[cityPart]) {
      return flagMap[cityPart];
    }
  }
  
  // Try exact match
  if (flagMap[searchText]) {
    return flagMap[searchText];
  }
  
  // Try partial match (most specific first)
  const sortedKeys = Object.keys(flagMap).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (searchText.includes(key)) {
      return flagMap[key];
    }
  }
  
  // Default: NO globe emoji - show placeholder text instead
  console.warn(`No flag found for: ${countryName}`);
  return '🏳️'; // White flag as placeholder
};

// Get venue image - using multiple sources for reliability
export const getVenueImage = (locationName: string, destination: string): string => {
  const city = destination.split(',')[0].trim();
  const location = locationName.trim();
  
  // Use Pexels API via their CDN (no API key needed for basic usage)
  // This is more reliable than Unsplash's random API
  const searchQuery = encodeURIComponent(`${location} ${city}`);
  
  // Use a hash to get consistent image for same location
  const hash = (location + city).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const imageId = 1000 + (hash % 8000); // Range: 1000-9000
  
  // Pexels provides reliable free stock photos
  return `https://images.pexels.com/photos/${imageId}/pexels-photo-${imageId}.jpeg?auto=compress&cs=tinysrgb&w=800&h=600`;
};

// Backup image URL
export const getBackupImage = (destination: string, type: string = 'travel'): string => {
  const hash = destination.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const imageId = 2000 + (hash % 7000);
  return `https://images.pexels.com/photos/${imageId}/pexels-photo-${imageId}.jpeg?auto=compress&cs=tinysrgb&w=800&h=600`;
};
