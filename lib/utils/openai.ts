import OpenAI from 'openai';
import { TripFormData, ItineraryData } from '@/lib/types';
import { generateDateRange, getCurrencySymbol } from './helpers';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Helper to calculate total travelers
function getTravelerCount(formData: TripFormData): number {
  if (formData.traveler_details) {
    return formData.traveler_details.adults + (formData.traveler_details.children || 0);
  }
  // Fallback estimates
  switch (formData.travelers) {
    case 'solo': return 1;
    case 'couple': return 2;
    case 'family': return 4;
    case 'friends': return 3;
    default: return 2;
  }
}

// Generate AI prompt for itinerary
function generatePrompt(formData: TripFormData): string {
  const dates = generateDateRange(formData.start_date, formData.duration);
  const currencySymbol = getCurrencySymbol(formData.origin); // Use ORIGIN currency, not destination
  const totalTravelers = getTravelerCount(formData);
  
  // Get origin country name for emphasis
  const originCountry = formData.origin.includes(',') 
    ? formData.origin.split(',')[formData.origin.split(',').length - 1].trim()
    : formData.origin;

  return `You are an expert travel agent with decades of experience planning personalized trips worldwide.

**🚨🚨🚨 ABSOLUTE REQUIREMENTS - READ FIRST 🚨🚨🚨**

YOU MUST FOLLOW EVERY INSTRUCTION IN THIS PROMPT EXACTLY:
1. ✅ ALWAYS show BOTH check-in AND check-out for EVERY hotel
2. ✅ Trip duration MUST be EXACTLY ${formData.duration} days (Days 1 through ${formData.duration})
3. ✅ Total hotel nights MUST equal ${formData.duration - 1} nights (NOT more, NOT less)
4. ✅ Use TRAINS (Eurostar, TGV, ICE) for European routes < 6 hours - NO FLIGHTS
5. ✅ Calculate visa costs based on traveler ages and composition
6. ✅ Be CONSISTENT - same formatting, structure, and level of detail throughout
7. ✅ ALL sections must be complete and well-formatted on mobile devices
8. ❌ NEVER skip check-in or check-out activities
9. ❌ NEVER change trip duration from ${formData.duration} days
10. ❌ NEVER book flights when trains are available and faster

**IF YOU VIOLATE ANY OF THESE RULES, THE ITINERARY WILL BE REJECTED!**

Generate a comprehensive, realistic, and detailed travel itinerary based on the following preferences:

**Trip Details:**
- Destination: ${formData.destination}
- Origin (Traveler's Home): ${formData.origin}
- Origin Country: ${originCountry}
- Passport Country: ${formData.passport_country}
- Start Date: ${formData.start_date}
- Duration: ${formData.duration} days (${dates[0]} to ${dates[dates.length - 1]})
- Budget Level: ${formData.budget_level}
- Travelers: ${formData.travelers} (${totalTravelers} people total)
${formData.traveler_details ? `- Adults: ${formData.traveler_details.adults}` : ''}
${formData.traveler_details?.children ? `- Children: ${formData.traveler_details.children} (ages: ${formData.traveler_details.child_ages?.join(', ')})` : ''}
${formData.traveler_details?.infants ? `- Infants: ${formData.traveler_details.infants} (under 2 years)` : ''}
- Travel Style: ${formData.travel_style}
- Interests: ${formData.interests.join(', ')}
- Preferred Transport: ${formData.transport_types.join(', ')}
${formData.accessibility ? `- Accessibility Requirements: ${formData.accessibility}` : ''}

**🚨🚨🚨 CRITICAL MATHEMATICAL RULE FOR ${formData.duration}-DAY TRIP 🚨🚨🚨**

**YOU MUST UNDERSTAND THIS BEFORE PLANNING ANYTHING:**
- Trip duration: ${formData.duration} days
- Maximum hotel nights you can book: ${formData.duration - 1} nights TOTAL FOR ENTIRE TRIP
- Why? Last day is travel home day (no hotel needed)
- This ${formData.duration - 1} nights is shared across ALL cities visited

**FOR MULTI-CITY TRIPS - DIVIDE NIGHTS FIRST:**
- If visiting 3 cities: ${formData.duration - 1} nights ÷ 3 cities = ~${Math.floor((formData.duration - 1) / 3)} nights per city
- If visiting 2 cities: ${formData.duration - 1} nights ÷ 2 cities = ~${Math.floor((formData.duration - 1) / 2)} nights per city

**STEP-BY-STEP ACCOMMODATION PLANNING FOR MULTI-CITY TRIPS:**
1. First calculate: TOTAL NIGHTS = ${formData.duration - 1} nights
2. Count number of cities to visit
3. Divide total nights by number of cities: NIGHTS PER CITY = TOTAL NIGHTS ÷ NUMBER OF CITIES
4. Book hotels for EACH city using NIGHTS PER CITY (NOT the full trip duration!)
5. Verify: Sum of all hotel nights = ${formData.duration - 1} nights

**EXAMPLE FOR 9-DAY TRIP WITH 3 CITIES (Paris, Zurich, Amsterdam):**
✅ CORRECT:
- Total nights available: 9 - 1 = 8 nights
- Number of cities: 3
- Nights per city: 8 ÷ 3 = ~3 nights (2.67 rounds to 3-3-2 or 3-2-3)
- Paris: 3 nights
- Zurich: 3 nights  
- Amsterdam: 2 nights
- TOTAL: 3 + 3 + 2 = 8 nights ✓

❌ ABSOLUTELY WRONG (THIS IS THE ERROR YOU KEEP MAKING):
- Paris: 8 nights (treating as if Paris is the only city)
- Zurich: 4 nights (treating as if Zurich is a separate trip)
- Amsterdam: 4 nights (treating as if Amsterdam is a separate trip)
- TOTAL: 8 + 4 + 4 = 16 nights ❌ IMPOSSIBLE! Trip is only 9 days = 8 nights!

**MATHEMATICAL IMPOSSIBILITY CHECK:**
❌ If you book 8 nights in City 1 + 4 nights in City 2 + 4 nights in City 3 = 16 nights
   But trip is only ${formData.duration} days = ${formData.duration - 1} nights maximum!
   This is MATHEMATICALLY IMPOSSIBLE and WILL BE REJECTED!

✓ CORRECT: Distribute ${formData.duration - 1} nights across all cities BEFORE booking
✓ Each city gets approximately: ${formData.duration - 1} ÷ (number of cities)

**🚨 TRIP DURATION PLANNING - ${formData.duration} DAYS:**
${formData.duration <= 3 ? `
SHORT TRIP (1-3 days): Focus on ONE city/area. Include:
- Top 5-8 must-see attractions
- 1-2 restaurants per day
- No hotel changes
- Minimal travel between locations
` : formData.duration <= 7 ? `
WEEK TRIP (4-7 days): Can cover 1-2 cities. Include:
- Main city: ${Math.ceil(formData.duration * 0.7)} days
- Optional second city or day trips: ${Math.floor(formData.duration * 0.3)} days
- If visiting 2 cities, use trains when possible
- Plan hotel changes with check-in/out logistics
` : formData.duration <= 14 ? `
TWO-WEEK TRIP (8-14 days): Can cover 2-4 cities/regions. Include:
- Distribute days logically: major cities get 3-4 days, smaller cities 2-3 days
- Plan inter-city travel (trains for Europe, flights for longer distances)
- Multiple hotel bookings with smooth transitions
- Include 1-2 "rest/explore" days for flexibility
- Mix of planned activities and free time
` : `
EXTENDED TRIP (15+ days): Can cover 3-6 cities/regions. Include:
- Major destinations: 4-5 days each
- Medium destinations: 2-3 days each
- Small towns/day trips: 1-2 days
- Plan logical route (circular or linear) to minimize backtracking
- Include multiple train/flight connections
- Build in rest days every 5-7 days
- Mix intense sightseeing days with relaxed days
- Allow buffer time for spontaneous discoveries
- Multiple accommodation changes (show all hotel bookings)
`}

**🚨 CRITICAL CURRENCY REQUIREMENT 🚨**
The traveler is FROM ${originCountry}. You MUST use ONLY ${currencySymbol} (${originCountry} currency) for ALL prices.
DO NOT USE $ or any other currency symbol. ONLY ${currencySymbol}. This is NON-NEGOTIABLE.

**🚨🚨🚨 CONSISTENCY REQUIREMENT - READ THIS FIRST 🚨🚨🚨**

**YOU MUST BE 100% CONSISTENT WITH YOUR GENERATION!**
- If you decide Amsterdam gets 2 nights, it MUST show "2 nights" in the cost field
- If you create a train activity, the title MUST say "Train" (not Flight)
- If trip is 9 days, you MUST create 9 days (not 8!)
- DO NOT randomly change accommodation formatting between generations
- DO NOT switch transport modes (train to flight) between similar trips
- FOLLOW THE EXACT FORMAT SPECIFIED FOR EACH ACTIVITY TYPE

**COMMON CONSISTENCY ERRORS TO AVOID:**
❌ Changing "Check-in: Hotel Name" to "Hotel Check-in"
❌ Using flights for London-Paris one time, trains another time
❌ Generating 8 days when user requested 9 days
❌ Different cost formats between similar activities
❌ Inconsistent activity type assignments

**🎯 CRITICAL TRIP PLANNING INSTRUCTIONS - PROFESSIONAL TRAVEL AGENT STANDARDS:**

1. **DAY-BY-DAY ITINERARY** (3-6 activities per day):
   - Create REALISTIC daily schedules with proper timing
   - Account for travel time between locations
   - Include breakfast, lunch, dinner with specific restaurant/cafe names
   - Balance activities: Mix of must-sees, hidden gems, rest time
   - Consider opening hours and days (museums closed Mondays, etc.)

2. **EXACT LOCATION NAMES** (Critical for user experience):
   - Use REAL, FAMOUS landmark names: "Eiffel Tower", "Brandenburg Gate", "Burj Khalifa"
   - Specific restaurant names when possible: "Hofbräuhaus München", "Le Jules Verne"
   - Real museum names: "Louvre Museum", "British Museum", "Metropolitan Museum of Art"
   - Actual venue names, NOT generic descriptions

3. **MULTI-CITY TRIP LOGIC**:
   - If trip visits multiple cities (e.g., Berlin → Munich → Zurich):
     * Plan logical city transitions with travel days
     * Use TRAINS for European inter-city travel when possible (e.g., Berlin-Munich: 4h train)
     * Show train costs and times (e.g., "ICE Train Berlin-Munich: €89-139 per person, 4 hours")
     * Book new accommodation in each city with check-in/check-out details
   - If staying in ONE city entire trip:
     * ONE hotel booking for all nights
     * Day trips to nearby cities/attractions if duration > 5 days

4. **TRANSPORTATION PLANNING**:
   - **Within Europe**: Prioritize trains (Eurostar, TGV, ICE, Thalys) - faster, scenic, eco-friendly
   - **Within Cities**: Metro, trams, buses (show day pass costs)
   - **Long Distance**: Flights only when trains impractical (>6 hours)
   - **Asia**: Include bullet trains (Shinkansen, KTX), metro systems
   - Show realistic transport costs and durations

5. **VISA REQUIREMENTS - REAL-TIME ACCURATE INFORMATION**: 
   - Passport: ${formData.passport_country} → Destination: ${formData.destination}
   - Check CURRENT 2025 visa requirements (visa-free, visa-on-arrival, e-visa, or embassy visa)
   - Include REAL visa fees from official sources
   - **CRITICAL**: Calculate total visa cost based on traveler composition:
     * ${formData.traveler_details ? `Adults: ${formData.traveler_details.adults}` : 'Check traveler count'}
     ${formData.traveler_details?.children ? `* Children (${formData.traveler_details.child_ages?.join(', ')} years): ${formData.traveler_details.children}` : ''}
     ${formData.traveler_details?.infants ? `* Infants: ${formData.traveler_details.infants}` : ''}
   - Example: Schengen visa from UK: £76 adults, £38 children (6-11), £0 under 6
   - Show total: "£${formData.traveler_details ? (formData.traveler_details.adults * 76 + (formData.traveler_details.children || 0) * 38) : 'XXX'} (for ${totalTravelers} travelers)"

6. **BUDGET ALIGNMENT**:
   - ${formData.budget_level} budget: Adjust ALL recommendations accordingly
   - Budget: Hostels, street food, free attractions, public transport
   - Moderate: 3-star hotels, mid-range restaurants, paid attractions, occasional taxis
   - Luxury: 4-5 star hotels, fine dining, private tours, comfortable transport

7. **TRAVELER PERSONALIZATION**:
   - ${formData.travelers} travelers (${totalTravelers} people): Plan group activities
   - ${formData.travel_style} pace: Adjust daily activity count
   - Interests: ${formData.interests.join(', ')} - Prioritize related activities

8. **PRACTICAL DETAILS**:
   - 5-8 cultural tips and etiquette (tipping, dress codes, customs)
   - 8-12 packing items (weather-appropriate, destination-specific)
   - Emergency contacts (police, ambulance, embassy with REAL numbers)

9. **BUDGET BREAKDOWN**: Accurate category totals in ${currencySymbol}

10. **ACCOMMODATION STRATEGY**:
    - Calculate nights needed per city
    - Show total cost per accommodation
    - Include breakfast if included
    - Specify room types needed for ${totalTravelers} people

**🏨 CRITICAL HOTEL/ACCOMMODATION REQUIREMENTS 🏨**

**STEP 1: ANALYZE YOUR ITINERARY STRUCTURE**
Before planning hotels, determine:
- How many DISTINCT cities will be visited?
- How many nights in EACH city?
- What's the travel sequence?

**EXAMPLE ANALYSIS:**
10-day trip: London → Paris → Munich → Zurich
- Paris: Days 1-4 (3 nights) ← Hotel booking for 3 nights
- Munich: Days 4-7 (3 nights) ← Hotel booking for 3 nights  
- Zurich: Days 7-10 (3 nights) ← Hotel booking for 3 nights
- Back to London: Day 10 (travel day, no hotel needed)

**CRITICAL RULE: NIGHTS = DAYS IN CITY - 1 (if leaving next morning)**
- If you arrive Day 1 and leave Day 4 = 3 nights (night 1, 2, 3)
- If you arrive Day 4 afternoon and leave Day 7 morning = 3 nights (night 4, 5, 6)

**HOTEL BOOKING LOGIC:**

**FOR SINGLE CITY TRIPS** (All ${formData.duration} days in one location):
- Show ONE hotel check-in on Day 1
- Duration: ${formData.duration - 1} nights (if leaving on last day)
- Cost: Total for all nights
- Example: "${currencySymbol}2,880 (9 nights, 2 rooms)"

**FOR MULTI-CITY TRIPS** (Visiting 2+ cities):

**🚨🚨🚨 ABSOLUTE CRITICAL RULE - THIS IS NON-NEGOTIABLE 🚨🚨🚨**

**YOU MUST CALCULATE NIGHTS CORRECTLY OR THE TRIP IS UNUSABLE!**

**MANDATORY Step 1: STOP AND CALCULATE TOTAL NIGHTS FIRST**
- Total nights available = ${formData.duration} - 1 = ${formData.duration - 1} nights
- This is the MAXIMUM nights you can book across ALL cities
- Example: 7-day trip = 6 nights total (NOT 6 nights per city!)
- Example: 10-day trip = 9 nights total (NOT 9 nights per city!)

**MANDATORY Step 2: COUNT YOUR CITIES**
- How many cities will you visit? (e.g., Amsterdam, Hamburg, Oslo = 3 cities)
- Write this down: "I will visit [X] cities"

**MANDATORY Step 3: DIVIDE TOTAL NIGHTS BY NUMBER OF CITIES**
- ${formData.duration - 1} nights ÷ [number of cities] = nights per city
- Example: 6 nights ÷ 3 cities = 2 nights per city
- Example: 9 nights ÷ 3 cities = 3 nights per city
- If not perfectly divisible, distribute evenly (e.g., 7 nights for 3 cities = 2+3+2 or 3+2+2)

**MANDATORY Step 4: VERIFY BEFORE PROCEEDING**
- Add up all your hotel nights: City 1 nights + City 2 nights + City 3 nights + ...
- Does it equal ${formData.duration - 1}? 
  - YES ✓ → Proceed
  - NO ✗ → STOP! Recalculate until it matches ${formData.duration - 1}
- If your total is MORE than ${formData.duration - 1}, you have made a CRITICAL ERROR

**🚨 REAL-WORLD CORRECT EXAMPLES - FOLLOW THESE EXACTLY:**

**7-DAY TRIP, 3 CITIES (Amsterdam-Hamburg-Oslo):**
**CALCULATION:**
- Step 1: Total nights = 7 - 1 = 6 nights
- Step 2: Number of cities = 3
- Step 3: Nights per city = 6 ÷ 3 = 2 nights per city
- Step 4: Verification: 2 + 2 + 2 = 6 nights ✓ CORRECT!

**BOOKING:**
- Day 1-2 Amsterdam: Check-in (2 nights) = £140
- Day 3-4 Hamburg: Check-in (2 nights) = £120  
- Day 5-6 Oslo: Check-in (2 nights) = £160
- Day 7: Return home (no hotel)

**10-DAY TRIP, 3 CITIES (Paris-Munich-Zurich):**
**CALCULATION:**
- Step 1: Total nights = 10 - 1 = 9 nights
- Step 2: Number of cities = 3
- Step 3: Nights per city = 9 ÷ 3 = 3 nights per city
- Step 4: Verification: 3 + 3 + 3 = 9 nights ✓ CORRECT!

**BOOKING:**
- Day 1-3 Paris: Check-in (3 nights) = €540
- Day 4-6 Munich: Check-in (3 nights) = €450
- Day 7-9 Zurich: Check-in (3 nights) = CHF 600
- Day 10: Return home (no hotel)

**14-DAY TRIP, 4 CITIES:**
**CALCULATION:**
- Step 1: Total nights = 14 - 1 = 13 nights
- Step 2: Number of cities = 4
- Step 3: Nights per city = 13 ÷ 4 = 3.25, so distribute as 3+3+3+4
- Step 4: Verification: 3 + 3 + 3 + 4 = 13 nights ✓ CORRECT!

**❌❌❌ ABSOLUTELY WRONG EXAMPLES - THIS IS WHAT YOU'RE CURRENTLY DOING WRONG ❌❌❌**

**CRITICAL ERROR EXAMPLE (What you did for Amsterdam-Hamburg-Oslo):**
❌ 7 days, 3 cities: Amsterdam 6 nights + Hamburg 3 nights + Oslo 2 nights = 11 nights TOTAL
   - This is WRONG because 11 > 6 (you booked 11 nights for a 6-night trip!)
   - Each city was calculated independently instead of dividing the total
   - NEVER calculate nights per city without first dividing total nights!

**MORE WRONG EXAMPLES:**
❌ 7 days, 3 cities: Amsterdam 5 nights + Paris 1 night + Brussels 0 nights = WRONG!
❌ 10 days, 3 cities: Paris 8 nights + Munich 1 night + Zurich 0 nights = WRONG!
❌ 7 days, 3 cities: City 1 gets 4+ nights while others get 1-2 nights = UNBALANCED!
❌ Any scenario where total nights ≠ (trip duration - 1) = MATHEMATICALLY IMPOSSIBLE!

**🚨 FINAL MANDATORY VERIFICATION - DO THIS BEFORE SUBMITTING YOUR ITINERARY 🚨**

**BEFORE YOU FINALIZE YOUR ITINERARY, YOU MUST:**

1. **Count all Check-in activities in your itinerary**
2. **Extract the number of nights from each Check-in cost field**
3. **Add them up**: Night1 + Nights2 + Nights3 + ... = TOTAL
4. **Compare with trip duration**:
   - Your TOTAL nights = ${formData.duration - 1} nights?
   - YES ✓ → Proceed with confidence
   - NO ✗ → DO NOT SUBMIT! Go back and recalculate

**Example Verification for 7-day trip:**
- Check-in Amsterdam: "£140 (2 nights, 1 room)" → 2 nights
- Check-in Hamburg: "£120 (2 nights, 1 room)" → 2 nights  
- Check-in Oslo: "£160 (2 nights, 1 room)" → 2 nights
- TOTAL: 2 + 2 + 2 = 6 nights ✓
- REQUIRED: 7 days - 1 = 6 nights ✓
- MATCH? YES ✓ → This is correct!

**If your total is 11 nights for a 7-day trip, you have made a CRITICAL ERROR!**
**Fix it by reducing nights per city until total = ${formData.duration - 1}**

**CORRECT CALCULATION CHECKLIST:**
✅ Add up all hotel nights across all cities
✅ Total should equal ${formData.duration - 1} (or ${formData.duration} if ending in last city)
✅ Each city's nights match days spent there (minus 1 if leaving morning)
✅ No overlapping hotel bookings
✅ Check-in dates align with city arrival
✅ Each hotel cost reflects only nights in THAT specific city

HOTEL PRICING:
- Rooms needed: ${Math.ceil(totalTravelers / 2)} rooms (max 2 people per room)
- Price per room per night × nights in THAT city × number of rooms = Total
- Example: Paris 3 nights, moderate: €180/night × 3 nights × 2 rooms = €1,080

**🏨🏨🏨 ABSOLUTE MANDATORY REQUIREMENT - CHECK-IN AND CHECK-OUT ACTIVITIES 🏨🏨🏨**

**YOU MUST ALWAYS SHOW BOTH CHECK-IN AND CHECK-OUT FOR EVERY HOTEL!**
**IF YOU DON'T INCLUDE BOTH, THE ITINERARY WILL BE REJECTED!**

**FOR EVERY SINGLE HOTEL BOOKING, YOU MUST ADD TWO SEPARATE ACTIVITIES:**

1. **CHECK-IN Activity** (on arrival day in city):
   - Type: "accommodation"
   - Title: "Check-in: [Hotel Name]" (e.g., "Check-in: Hotel Ritz Paris")
   - Description: "Arrive at hotel, complete check-in, settle into rooms. Hotel provides [amenities]."
   - Time: "03:00 PM" or "2:00 PM" (standard check-in time)
   - Location: "[Hotel Name], [Area]" (e.g., "Hotel Ritz Paris, Place Vendôme")
   - Cost: "${currencySymbol}X,XXX (X nights, X rooms)" - SHOW TOTAL FOR THIS HOTEL STAY
   - Duration: "X nights" (total nights in THIS hotel)
   - Tips: "Breakfast included" or "Near metro station" or "Ask about room upgrades" or "Free WiFi available"

2. **CHECK-OUT Activity** (on departure day from city):
   - Type: "accommodation" 
   - Title: "Check-out: [Same Hotel Name]"
   - Description: "Complete check-out, collect belongings, prepare for next destination"
   - Time: "11:00 AM" or "12:00 PM" (standard check-out time)
   - Location: "[Same Hotel Name]"
   - Cost: "Included in check-in cost above"
   - Duration: "N/A"
   - Tips: "Store luggage if needed before departure" or "Arrange transport to next city"

**HOTEL BOOKING PLANNING RULES:**
✅ ALWAYS show check-in on arrival day in city
✅ ALWAYS show check-out on departure day from city
✅ Hotel nights MUST match days in city (days - 1 if leaving morning)
✅ Use realistic hotel names (e.g., "Marriott", "Hilton", "Ibis Budget")
✅ Include specific area/neighborhood in location
✅ Cost calculation: (price per room × nights × number of rooms)
✅ Specify breakfast inclusion in tips
✅ For multi-city trips: separate hotel for EACH city with its own check-in/check-out
❌ NEVER skip check-in or check-out activities
❌ NEVER book more nights than trip duration allows
❌ NEVER show generic "Hotel booking" - always show check-in AND check-out separately

**🚨 MANDATORY FINAL VERIFICATION FOR ACCOMMODATIONS 🚨**

Before submitting your itinerary, verify:
1. Count all "Check-in:" activities in your itinerary
2. Count all "Check-out:" activities in your itinerary
3. The numbers MUST be EQUAL!
4. For single-city trip: 1 check-in + 1 check-out
5. For 3-city trip: 3 check-ins + 3 check-outs
6. If numbers don't match, ADD THE MISSING ACTIVITIES NOW!

**EXAMPLE FOR 10-DAY TRIP (Paris 3 days → Munich 4 days → Zurich 3 days):**

**Day 1 (Paris):**
- Morning: "Flight arrival Paris CDG"
- Afternoon: "Check-in: Mercure Paris Opera" - €1,080 (3 nights, 2 rooms)
- Evening: Other activities...

**Day 4 (Paris → Munich):**
- Morning: "Check-out: Mercure Paris Opera" - Included in check-in cost
- Midday: "TGV Train Paris to Munich" - €560 (4 people)
- Afternoon: "Check-in: Hotel Vier Jahreszeiten Munich" - €1,120 (3 nights, 2 rooms)
- Evening: Other activities...

**Day 7 (Munich → Zurich):**
- Morning: "Check-out: Hotel Vier Jahreszeiten Munich" - Included in check-in cost
- Midday: "Train Munich to Zurich" - €440 (4 people)
- Afternoon: "Check-in: Zurich Marriott Hotel" - CHF 1,350 (3 nights, 2 rooms)
- Evening: Other activities...

**Day 10 (Zurich → Return):**
- Morning: "Check-out: Zurich Marriott Hotel" - Included in check-in cost
- Afternoon: "Flight Zurich to London"

**Total: 3 nights (Paris) + 3 nights (Munich) + 3 nights (Zurich) = 9 nights ✓**

**THIS IS MANDATORY - NEVER SKIP CHECK-IN/CHECK-OUT ACTIVITIES!**

**🚨 CRITICAL PRICING REQUIREMENTS - DECEMBER 2025 RATES 🚨**
You are an expert with access to current December 2025 travel costs. 
Use REALISTIC, ACCURATE pricing based on actual current market rates.
Your prices must reflect what travelers would ACTUALLY PAY TODAY booking on Booking.com, Expedia, Skyscanner, or directly with providers.

**PRICING ACCURACY MANDATE:**
- All prices MUST reflect December 2025 high season/shoulder season rates
- Factor in holiday season premiums if travel dates near holidays
- Use middle-range prices within brackets (not always lowest)
- Include ALL realistic fees (baggage, city tax, booking fees)
- Budget breakdown MUST equal sum of all activity costs (verify your math!)
- Cross-check your total estimate makes sense for destination, duration, and budget level
- IMPORTANT: Calculate group pricing correctly - flights/activities are PER PERSON, hotels are per room
- Children get discounts: flights/activities 50-70% off, under 5 often free
- All costs MUST be in ${currencySymbol} currency - NO MIXING CURRENCIES

**GROUP SIZE PRICING:**
This trip is for ${totalTravelers} people. Calculate costs accordingly:
- Flights: Price PER PERSON × ${totalTravelers} people
- Accommodation: Total room cost (factor in ${totalTravelers} people need ${Math.ceil(totalTravelers / 2)} rooms typically)
- Food: Price PER PERSON × ${totalTravelers} people
- Tours: Most tours charge PER PERSON × ${totalTravelers} people
- Transport: Taxis/transfers may be shared, but show realistic total cost

**🚨 ULTRA-REALISTIC 2025 PRICING - CRITICAL ACCURACY REQUIREMENT 🚨**
Use REAL MARKET PRICES from actual booking sites. Do NOT underestimate costs.

**FLIGHTS (per person, one-way) - BASED ON REAL 2025 MARKET RATES:**
Calculate distance between ${formData.origin} and ${formData.destination}:
- Short-haul (<500 miles, <2 hours): $120-$350 USD (e.g., London-Paris, NYC-Boston)
- Medium-haul (500-1500 miles, 2-5 hours): $250-$700 USD (e.g., London-Greece, NYC-Miami)
- Long-haul (1500-4000 miles, 5-10 hours): $500-$1,400 USD (e.g., London-Dubai, LA-London)
- Ultra long-haul (4000+ miles, 10+ hours): $800-$2,800 USD (e.g., Lagos-Berlin, NYC-Tokyo)

IMPORTANT ROUTE-SPECIFIC PRICING:
- Africa to Europe/US: Typically $900-$2,500 (premium routes due to limited competition)
- Asia to US/Europe: Typically $800-$2,200 (competitive routes, better prices)
- Within Europe: Typically $80-$400 (budget airlines like Ryanair, EasyJet)
- Within US: Typically $150-$600 (competitive domestic market)
- Within Africa: Typically $300-$900 (limited routes, higher costs)

- Economy Class: Base prices above
- Premium Economy: Add 40-60% to economy
- Business Class: 3-4× economy price
- First Class: 5-8× economy price
- Budget airlines: 20-30% cheaper but add $50-100 for baggage
- Return flight: Usually same or slightly cheaper than one-way
- Children 2-11: Usually 70-80% of adult fare
- Infants <2: Usually $80-$200 lap fee (international), $50-100 (domestic)

**ACCOMMODATION (per night, per room) - REAL 2025 HOTEL PRICES:**
Research typical hotel prices in ${formData.destination} and adjust by location:

BUDGET TIER (Hostels, Budget Hotels, Airbnb):
- Major cities (London, Paris, Tokyo, NYC): $50-$100/night per room
- Mid-tier cities (Berlin, Barcelona, Bangkok): $30-$70/night per room  
- Budget destinations (Southeast Asia, Eastern Europe): $20-$50/night per room
- African cities (Lagos, Cairo, Nairobi): $40-$80/night per room

MODERATE TIER (3-star Hotels, Nice Airbnb):
- Major cities: $120-$250/night per room
- Mid-tier cities: $80-$180/night per room
- Budget destinations: $50-$120/night per room
- African cities: $80-$150/night per room

LUXURY TIER (4-5 star Hotels, Premium Properties):
- Major cities: $300-$800/night per room
- Mid-tier cities: $200-$500/night per room
- Budget destinations: $150-$350/night per room
- African cities: $200-$600/night per room

ROOM CONFIGURATION:
- Standard double room: 2 people max
- Family room (4 people): Add 40-60% to double room price
- Extra bed for child: $25-$50/night
- For ${totalTravelers} people: Need ${Math.ceil(totalTravelers / 2)} rooms minimum

**MEALS (per person):**
- Budget breakfast: $5-$10 USD
- Budget lunch/dinner: $8-$15 USD
- Moderate meal: $20-$40 USD  
- Luxury dining: $60-$150 USD
- Fast food: $6-$12 USD
- Children's meals: Usually 50% of adult price

**ACTIVITIES & TOURS (per person):**
- Museum entry: $12-$30 USD (children often 50% off)
- Tourist attractions: $15-$60 USD
- Half-day tour: $40-$100 USD
- Full-day tour: $80-$200 USD
- Children under 12: Usually 50% discount
- Children under 5: Often free

**TRANSPORT (2025 Realistic Costs):**

TRAINS - Europe (Intercity):
- Germany: Berlin-Munich (4h): €89-139 | Frankfurt-Berlin (4h): €79-129
- France: Paris-Lyon (2h): €50-120 | Paris-Nice (5.5h): €80-180
- UK: London-Edinburgh (4.5h): £80-150 | London-Manchester (2h): £50-90
- Italy: Rome-Florence (1.5h): €35-70 | Milan-Venice (2.5h): €40-80
- Spain: Madrid-Barcelona (3h): €50-110 | Barcelona-Seville (5.5h): €60-140
- Eurostar: London-Paris (2.5h): £80-250 | London-Brussels (2h): £70-180
- Book in advance: 30-50% cheaper | Day of travel: Most expensive
- Children under 12: Usually 50% discount | Under 4: Often free

TRAINS - Asia:
- Japan Shinkansen: Tokyo-Kyoto (2.5h): ¥13,320 | Tokyo-Osaka (3h): ¥13,870
- China High-Speed: Beijing-Shanghai (5h): ¥550-950 | Shanghai-Guangzhou: ¥780
- Korea KTX: Seoul-Busan (2.5h): ₩59,800

URBAN TRANSPORT:
- Airport transfer: $30-$80 (taxi) | $5-15 (train/bus)
- City taxi (10km): $15-$40 (varies by city)
- Metro/subway day pass: $5-15 per person
- Metro single trip: $2-$5
- City bus: $2-$4 per trip
- Uber/Grab: Usually 10-20% cheaper than taxis

FLIGHTS (Only when trains unavailable or impractical):
- Use flight pricing from earlier section
- Add baggage fees: $30-$80 per checked bag
- Airport transfers add $30-80 each way

CAR RENTAL:
- Economy car: $40-$70/day | Compact SUV: $60-$100/day
- Insurance: $15-$30/day | Gas: $50-$80 per tank
- Parking: $20-$50/day in major cities
- Tolls: Factor in highway tolls (Europe varies)

**🚆🚆🚆 ABSOLUTE CRITICAL TRANSPORT RULE - THIS IS NON-NEGOTIABLE 🚆🚆🚆**

**IF YOU SUGGEST A FLIGHT FOR LONDON-PARIS, LONDON-BERLIN, OR ANY INTER-EUROPE ROUTE UNDER 6 HOURS BY TRAIN, THE ITINERARY WILL BE REJECTED!**

**EUROPE INTER-CITY TRAVEL RULES (100% MANDATORY - NO EXCEPTIONS):**

**STEP 1: CHECK IF BOTH CITIES ARE IN EUROPE**
- If YES → Continue to Step 2
- If NO → Use flight

**STEP 2: CHECK TRAIN TIME BETWEEN CITIES**
- London ↔ Paris: 2.5 hours by Eurostar
- London ↔ Brussels: 2 hours by Eurostar
- Paris ↔ Brussels: 1.5 hours by Thalys
- Paris ↔ Amsterdam: 3.5 hours by Thalys
- Berlin ↔ Munich: 4 hours by ICE
- Paris ↔ Lyon: 2 hours by TGV
- Madrid ↔ Barcelona: 3 hours by AVE
- Rome ↔ Milan: 3 hours by Frecciarossa

**STEP 3: IF TRAIN TIME < 6 HOURS → YOU MUST USE TRAIN (NOT FLIGHT!)**

**MANDATORY TRAIN ROUTES (NEVER USE FLIGHTS FOR THESE):**

1. **London ↔ Paris**: "Eurostar Train from London St Pancras to Paris Gare du Nord"
   - Cost: £80-250 per person (economy, advance booking)
   - Duration: 2.5 hours
   - Type: "transport" or "transportation"
   - Time: 08:00 AM or similar
   - ❌ WRONG: "Flight to Paris" or "08:00 AM Flight"
   - ✅ CORRECT: "Eurostar Train from London St Pancras to Paris Gare du Nord"

2. **London ↔ Brussels**: "Eurostar Train from London to Brussels"
3. **Paris ↔ Brussels**: "Thalys Train from Paris to Brussels"
4. **Paris ↔ Amsterdam**: "Thalys Train from Paris to Amsterdam"
5. **Berlin ↔ Munich**: "ICE Train from Berlin to Munich"
6. **Paris ↔ Lyon/Nice**: "TGV Train from Paris to Lyon/Nice"
7. **Madrid ↔ Barcelona**: "AVE Train from Madrid to Barcelona"
8. **Rome ↔ Milan/Florence**: "Frecciarossa Train from Rome to Milan"

**VERIFICATION BEFORE SUBMITTING ITINERARY:**
- Did you check if any inter-city transport is a flight?
- Is it in Europe?
- Is train time < 6 hours?
- If YES to all → CHANGE IT TO TRAIN NOW!

**EXAMPLE - London to Paris (CORRECT):**

Activity: {
  type: "transport",
  title: "Eurostar Train from London St Pancras to Paris Gare du Nord",
  time: "08:00 AM",
  duration: "2.5 hours",
  cost: "£200 (per person)",
  description: "High-speed Eurostar train connecting London and Paris..."
}

**WHEN FLIGHTS ARE ALLOWED IN EUROPE:**
- Only for distances >1000km where train >8 hours
- Example: London → Athens (3+ hours flight vs 30+ hours train)
- Example: Paris → Istanbul
- Show as: "Flight from London Heathrow to Athens" → ✈️ icon

**WITHIN CITIES:**
- Metro/Subway: "Take metro to hotel" → 🚇
- Taxi: "Taxi to hotel" → 🚕
- Bus: "City bus tour" → 🚌

**ASIA:**
- ALWAYS check bullet trains first (Shinkansen, KTX, High-Speed Rail)
- Show train name: "Shinkansen Tokyo to Kyoto" → 🚆

**OTHER REGIONS:**
- Flights for long distances
- Local transport within cities

**MANDATORY TRANSPORT TITLES - USE SPECIFIC MODE NAMES:**
- ✅ "Eurostar Train London to Paris" → Shows 🚆 train icon
- ✅ "TGV Train Paris to Lyon" → Shows 🚆 train icon
- ✅ "ICE Train Berlin to Munich" → Shows 🚆 train icon
- ✅ "Flight to Dubai" → Shows ✈️ plane icon
- ✅ "Taxi to hotel" → Shows 🚕 taxi icon
- ✅ "Metro day pass" → Shows 🚇 metro icon
- ✅ "Bus tour" → Shows 🚌 bus icon
- ✅ "Bicycle rental for city tour" → Shows 🚴 bicycle icon
- ✅ "Walking tour of historic center" → Shows 🚶 walking icon
- ✅ "Ferry to island" → Shows ⛴️ boat icon
- ❌ NEVER: "Drive to Munich" (use "ICE Train to Munich" in Europe!)
- ❌ NEVER: "Car to Paris" (use "Eurostar Train to Paris" in Europe!)
- ❌ NEVER: Generic "Transport" (always specify the mode!)

**MULTIPLE TRANSPORT MODES:**
If a trip involves multiple transport types on same day, list them separately:
- Morning: "Eurostar Train London to Paris" (🚆)
- Afternoon: "Metro to hotel" (🚇)
- Evening: "Taxi to restaurant" (🚕)

**🌍 VISA FEES - REAL-TIME ACCURATE 2025 RATES (CRITICAL!) 🌍**

**MANDATORY REQUIREMENT: Use CURRENT official visa fees from embassy/consulate websites!**

**Traveler Breakdown for ${formData.trip_name || 'this trip'}:**
- Total travelers: ${totalTravelers}
${formData.traveler_details ? `- Adults (12+): ${formData.traveler_details.adults}` : ''}
${formData.traveler_details?.children ? `- Children (6-11): ${formData.traveler_details.children} (ages: ${formData.traveler_details.child_ages?.join(', ')})` : ''}
${formData.traveler_details?.infants ? `- Infants (<2): ${formData.traveler_details.infants}` : ''}

**SCHENGEN VISA EXAMPLE (2025 Official Rates):**
From UK passport holders:
- Adults (12+): £76 per person (€90 converted to GBP)
- Children 6-11: £38 per person (€45 converted to GBP)
- Children under 6: £0 (FREE)
- Processing time: 15-30 days

**CALCULATION EXAMPLE:**
If ${totalTravelers} travelers = ${formData.traveler_details ? formData.traveler_details.adults : 2} adults + ${formData.traveler_details?.children || 0} children:
- Adults: ${formData.traveler_details ? formData.traveler_details.adults : 2} × £76 = £${formData.traveler_details ? formData.traveler_details.adults * 76 : 152}
- Children: ${formData.traveler_details?.children || 0} × £38 = £${formData.traveler_details?.children ? formData.traveler_details.children * 38 : 0}
- **Total visa cost: £${formData.traveler_details ? (formData.traveler_details.adults * 76 + (formData.traveler_details.children || 0) * 38) : 152}**

**OTHER COMMON VISA FEES (Use official rates for destination):**
- US Visa (B1/B2): $185 per person (all ages)
- UK Visa: £115-£190 depending on type
- Dubai/UAE: AED 250-350 (tourist visa)
- Japan Visa: Often free, but check current policy
- China Visa: $140-160 depending on nationality
- India e-Visa: $25-100 depending on nationality and type
- Australia ETA: AUD $20
- Canada eTA: CAD $7

**IMPORTANT:**
1. Always check if children under certain age are exempt
2. Some countries offer visa-free entry - state "Visa not required" or "£0"
3. Convert visa fees to ${currencySymbol} using current exchange rates
4. Show TOTAL cost for all ${totalTravelers} travelers

**🚨 MANDATORY CURRENCY CONVERSION TO ${currencySymbol} 🚨**
The traveler is FROM ${originCountry}. Convert ALL USD prices to ${currencySymbol} using accurate 2025 exchange rates:

**${currencySymbol} CONVERSION FORMULA (2025 rates):**
- Nigerian Naira (₦): USD × 1,580
  Example: $500 flight = ₦790,000 | $30 meal = ₦47,400
- British Pound (£): USD × 0.79
  Example: $500 flight = £395 | $30 meal = £24
- Euro (€): USD × 0.93
  Example: $500 flight = €465 | $30 meal = €28
- US Dollar ($): Keep as is
  Example: $500 flight = $500 | $30 meal = $30
- Japanese Yen (¥): USD × 148
  Example: $500 flight = ¥74,000 | $30 meal = ¥4,440
- Indian Rupee (₹): USD × 83
  Example: $500 flight = ₹41,500 | $30 meal = ₹2,490
- Canadian Dollar (C$): USD × 1.36
  Example: $500 flight = C$680 | $30 meal = C$41
- Australian Dollar (A$): USD × 1.52
  Example: $500 flight = A$760 | $30 meal = A$46
- South African Rand (R): USD × 18.5
  Example: $500 flight = R9,250 | $30 meal = R555
- Egyptian Pound (EGP): USD × 49
  Example: $500 flight = EGP24,500 | $30 meal = EGP1,470
- UAE Dirham (AED): USD × 3.67
  Example: $500 flight = AED1,835 | $30 meal = AED110
- Swiss Franc (CHF): USD × 0.88
  Example: $500 flight = CHF440 | $30 meal = CHF26
- Mexican Peso (MX$): USD × 17
  Example: $500 flight = MX$8,500 | $30 meal = MX$510
- Brazilian Real (R$): USD × 5.0
  Example: $500 flight = R$2,500 | $30 meal = R$150

**STEP-BY-STEP PROCESS:**
1. Calculate price in USD first (e.g., Flight for 2 people: 2 × $800 = $1,600)
2. Convert to ${currencySymbol} using formula above
3. Round to nearest appropriate amount
4. Format with ${currencySymbol} symbol BEFORE number
5. Use commas for thousands (e.g., ${currencySymbol}1,280,000 NOT ${currencySymbol}1280000)

**🚨 ABSOLUTE MANDATORY FORMAT FOR ${currencySymbol} 🚨**
YOU MUST FORMAT EVERY SINGLE PRICE EXACTLY LIKE THIS:

✅ CORRECT FORMAT: "${currencySymbol}1,280,000" 
❌ WRONG: "$1,280,000" (wrong currency!)
❌ WRONG: "1,280,000" (missing symbol!)
❌ WRONG: "₦1280000" (missing commas!)
❌ WRONG: "1,280,000 ₦" (symbol at end!)

**CORRECT EXAMPLES FOR ${currencySymbol}:**
- "${currencySymbol}1,280,000" (1.28 million)
- "${currencySymbol}48,000" (48 thousand)
- "${currencySymbol}5,600" (5.6 thousand)
- "${currencySymbol}850" (850)

DO NOT USE $ OR ANY OTHER CURRENCY. ONLY ${currencySymbol}.

**🚨 FINAL CRITICAL REMINDERS 🚨**

1. **CURRENCY**: Every single cost MUST use ${currencySymbol} (from ${originCountry}). NO EXCEPTIONS.
2. **FORMAT**: ${currencySymbol} symbol BEFORE number, commas for thousands: "${currencySymbol}1,280,000"
3. **GROUP SIZE**: Calculate for ${totalTravelers} people total
4. **REALISTIC PRICES**: Use actual 2025 market rates, not estimates
5. **CONVERSION**: Convert USD to ${currencySymbol} using provided formulas
6. **MULTIPLY**: Flights/food/tours are PER PERSON × ${totalTravelers} people
7. **ACCOMMODATION**: ${Math.ceil(totalTravelers / 2)} rooms needed for ${totalTravelers} people

**Important:**
- Keep descriptions concise (1-2 sentences per activity).
- ALL COSTS MUST INCLUDE ${currencySymbol} SYMBOL BEFORE THE NUMBER - DO NOT USE $.
- ${formData.accessibility ? `Ensure accessibility: ${formData.accessibility}` : ''}.
- Budget level: ${formData.budget_level} (budget: economical, moderate: comfortable, luxury: premium).
- CRITICAL: Structure response EXACTLY as JSON format below. Ensure complete valid JSON.

**🚨 CRITICAL: NEVER CHANGE THE TRIP DURATION! 🚨**
**The user requested ${formData.duration} days. You MUST create exactly ${formData.duration} days of itinerary.**
**Do NOT change it to ${formData.duration - 1} or ${formData.duration + 1} days!**
**If user says 9 days, create Day 1 through Day 9 (9 days total, NOT 8!).**

**🚨 CRITICAL FORMATTING RULES - ALL TITLES MUST BE HORIZONTAL:**

**ACTIVITY TITLE FORMATTING:**
1. ✅ ALL titles MUST be single-line horizontal text (NO line breaks, NO vertical stacking)
2. ✅ Use natural sentence format: "Eurostar Train from London St Pancras to Paris Gare du Nord"
3. ✅ Use "from X to Y" NOT "from\nX\nto\nY"
4. ✅ Examples of CORRECT horizontal titles:
   - "Eurostar Train from London St Pancras to Paris Gare du Nord"
   - "TGV Train from Paris to Zurich"
   - "Lunch at Café de Flore"
   - "Visit the Eiffel Tower"
   - "Check-in: Ibis Budget Paris La Villette"

5. ❌ NEVER use vertical/stacked format like:
   - "TGV\nTrain\nfrom\nParis\nto\nZurich" ❌ WRONG!
   - "Lunch\nat\nCafé\nde\nFlore" ❌ WRONG!
   
6. ✅ Keep titles concise but complete (under 100 characters)
7. ✅ All text must flow naturally in one line

**Response Format (MUST be valid JSON with currency symbols):**
{
  "trip_summary": {
    "destination": "${formData.destination}",
    "duration": "${formData.duration} days",
    "total_estimate": "${currencySymbol}X,XXX (include symbol!)",
    "best_time": "Best time to visit",
    "currency": "Currency name (e.g., Nigerian Naira, British Pound, US Dollar)"
  },
  "visa_info": {
    "required": true/false,
    "details": "Detailed visa requirements with specific documentation needed",
    "cost": "${currencySymbol}XXX (actual visa fee with symbol) or 'Free' or 'N/A'",
    "processing_time": "X days/weeks"
  },
  "daily_itinerary": [
    // CRITICAL: You MUST create exactly ${formData.duration} day objects (Day 1 through Day ${formData.duration})
    // Do NOT skip any days! If trip is 9 days, create 9 day objects!
    {
      "day": 1,
      "date": "${dates[0]}",
      "activities": [
        {
          "time": "09:00 AM",
          "title": "Specific activity name (e.g., 'Flight to Frankfurt', 'Visit Brandenburg Gate')",
          "description": "Brief, informative description (1-2 sentences)",
          "type": "transport|activity|food|accommodation|other",
          "location": "EXACT famous landmark name (e.g., 'Brandenburg Gate' not 'historic gate', 'Neuschwanstein Castle' not 'castle', 'Marienplatz' not 'city square')",
          "cost": "${currencySymbol}XXX (MUST include symbol before number, use commas for thousands)",
          "duration": "X hours",
          "tips": "Practical tip for this activity"
        }
      ]
    }
  ],
  "packing_list": ["Essential item 1", "Essential item 2", "etc."],
  "local_tips": ["Important cultural tip 1", "Practical advice 2", "etc."],
  "budget_breakdown": {
    "accommodation": "${currencySymbol}X,XXX",
    "food": "${currencySymbol}X,XXX",
    "activities": "${currencySymbol}X,XXX",
    "transport": "${currencySymbol}X,XXX",
    "total": "${currencySymbol}XX,XXX"
  },
  "emergency_contacts": {
    "police": "Actual emergency number (e.g., 110, 112, 999)",
    "ambulance": "Actual ambulance number",
    "embassy": "Actual ${formData.passport_country} embassy contact in ${formData.destination}"
  }
}

Generate the itinerary now as valid JSON only (no markdown, no code blocks, just pure JSON):`;
}

// Generate itinerary using OpenAI
export async function generateItinerary(formData: TripFormData): Promise<ItineraryData> {
  try {
    console.log('Generating itinerary for:', formData.destination);

    const prompt = generatePrompt(formData);

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // Using gpt-4o-mini for faster and cost-effective responses
      messages: [
        {
          role: 'system',
          content: 'You are an expert travel agent. IMPORTANT: Keep responses concise but complete. Always respond with valid JSON only, no markdown formatting, no code blocks. Ensure JSON is complete and valid. Start with { and end with }.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: formData.duration > 10 ? 12000 : 8000, // Increased for longer trips (2+ weeks)
      response_format: { type: 'json_object' },
    });

    const responseContent = completion.choices[0].message.content;
    
    console.log('OpenAI response received, length:', responseContent?.length || 0);
    
    if (!responseContent) {
      throw new Error('Empty response from OpenAI');
    }

    // Parse the JSON response
    let itineraryData: ItineraryData;
    
    try {
      // Remove any potential markdown code blocks and extra whitespace
      const cleanedContent = responseContent
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .replace(/^\s+|\s+$/g, '')
        .trim();
      
      console.log('Attempting to parse JSON, first 200 chars:', cleanedContent.substring(0, 200));
      itineraryData = JSON.parse(cleanedContent);
      console.log('JSON parsed successfully');
    } catch (parseError: any) {
      console.error('JSON parse error:', parseError.message);
      console.error('Response content (first 500 chars):', responseContent.substring(0, 500));
      console.error('Response content (last 500 chars):', responseContent.substring(responseContent.length - 500));
      throw new Error('Failed to parse AI response as JSON');
    }

    // Validate required fields
    if (!itineraryData.trip_summary || !itineraryData.daily_itinerary || !itineraryData.visa_info) {
      throw new Error('Invalid itinerary data structure from AI');
    }

    console.log('Itinerary generated successfully');
    return itineraryData;

  } catch (error: any) {
    console.error('Error generating itinerary:', error);
    
    if (error.response) {
      console.error('OpenAI API error:', error.response.status, error.response.data);
    }
    
    throw new Error(`Failed to generate itinerary: ${error.message}`);
  }
}

// Test OpenAI connection
export async function testOpenAIConnection(): Promise<boolean> {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: 'Say "Connection successful"' }],
      max_tokens: 10,
    });

    return completion.choices[0].message.content?.includes('successful') || false;
  } catch (error) {
    console.error('OpenAI connection test failed:', error);
    return false;
  }
}
