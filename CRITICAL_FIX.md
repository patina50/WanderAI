# CRITICAL ISSUES TO FIX

Based on screenshot analysis:

## 1. FLAGS showing "NG" and "NL" text instead of emoji
- Browser is showing country codes, not rendering emoji flags
- Need to ensure proper UTF-8 encoding and emoji support

## 2. IMAGES not loading
- All activity images show placeholder gray boxes
- Unsplash URLs may be blocked or failing

## 3. CURRENCY showing $ instead of ₦
- OpenAI generating wrong currency
- Need to verify origin country detection

## 4. WRONG ICONS
- Flight showing car icon (🚗) instead of plane icon (✈️)
- Need to fix activity type icon mapping

## Fixes Applied:
- Will use Pexels/Picsum instead of Unsplash
- Will force UTF-8 meta tag for emoji rendering
- Will verify currency logic properly extracts from origin
- Will fix activity icon mapping for transport type
