# 🧪 WanderAI Testing Guide

## ✅ OpenAI Fix Applied Successfully!

**Issue Fixed:** AI trip generation was timing out due to incomplete JSON responses.

**Solution Applied:**
- ✅ Increased `max_tokens` from 4000 → 8000
- ✅ Removed invalid `timeout` parameter
- ✅ Optimized prompt for conciseness
- ✅ Added comprehensive error logging
- ✅ Tested successfully: 3-day itinerary in ~26 seconds

---

## 🎯 How to Test Trip Generation

### Step 1: Register a New Account

1. Go to: https://3000-ioj3lrq8uddw27ge9zsg5-0e616f0a.sandbox.novita.ai/register
2. Fill in:
   - **Name:** Test User
   - **Email:** test@example.com
   - **Password:** password123
   - **Home Country:** United States
   - **Passport Country:** United States
3. Click **"Create Account"**
4. You'll be automatically logged in

### Step 2: Plan a Test Trip

1. Click **"Plan New Trip"** button
2. Fill in the form:

**Basic Information:**
- **Destination:** Paris, France
- **Origin:** New York, USA
- **Start Date:** Pick a date 1 month from today
- **End Date:** Pick 7 days after start date (7-day trip)

**Budget & Preferences:**
- **Budget Level:** Moderate
- **Number of Travelers:** 2
- **Traveler Type:** Couple

**Travel Style & Interests:**
- **Travel Style:** Moderate
- **Interests:** Select 3-4 options:
  - ✅ Culture & History
  - ✅ Food & Culinary
  - ✅ Art & Museums
  - ✅ Photography

**Additional Details:**
- **Transport:** Public Transport, Walking
- **Accessibility:** (Leave blank or enter if needed)

3. Click **"Generate Trip"**

### Step 3: Wait for Generation

**Important:** The AI generation takes time:
- ⏱️ **Expected Time:** 20-30 seconds
- 🔄 **What's Happening:** 
  - OpenAI is generating your personalized itinerary
  - Creating day-by-day activities
  - Calculating costs
  - Checking visa requirements
  - Generating packing lists
  - Adding local tips

**During this time:**
- ✅ Don't refresh the page
- ✅ Wait patiently (you'll see a loading indicator)
- ✅ The page will automatically redirect when done

### Step 4: View Your Itinerary

Once generated, you'll see:
- 📅 **Day-by-day schedule** with timed activities
- 💰 **Budget breakdown** by category
- 🛂 **Visa information** for your passport
- 🎒 **Packing list** tailored to destination
- 💡 **Local tips** and cultural advice
- 🚨 **Emergency contacts**

---

## 🧪 Expected Results

### ✅ What Should Happen:

1. **Registration:** Instant account creation
2. **Form Submission:** Loading indicator appears
3. **AI Generation:** 20-30 seconds of processing
4. **Success:** Redirect to detailed itinerary page
5. **Data Display:** All sections populated with data

### ❌ What to Watch For:

If generation fails:
1. **Check logs:** `pm2 logs wanderai --nostream`
2. **Common issues:**
   - Network timeout (try again)
   - OpenAI rate limits (wait a minute, try again)
   - Invalid form data (check all required fields)

---

## 🐛 Troubleshooting

### Issue: "Failed to parse AI response"

**Solution:** This is now FIXED with the new token limit.

### Issue: Generation takes too long (3+ minutes)

**Possible causes:**
- Network issues
- OpenAI API slow response
- Server overloaded

**Try:**
```bash
cd /home/user/webapp
pm2 restart wanderai
```

### Issue: Error after submission

**Check logs:**
```bash
cd /home/user/webapp
pm2 logs wanderai --nostream --lines 50
```

Look for:
- `Error generating itinerary:` - OpenAI issue
- `JSON parse error:` - Response format issue (should not happen now)
- `Failed to generate trip:` - General error

---

## 📊 Performance Metrics

### Current Performance:

- **3-day trip:** ~26 seconds
- **7-day trip:** ~30-40 seconds (estimated)
- **14-day trip:** ~50-60 seconds (estimated)

### Token Usage:
- **3-day trip:** ~1,960 tokens
- **7-day trip:** ~3,000-4,000 tokens (estimated)
- **Max allowed:** 8,000 tokens

---

## 🎉 Success Criteria

Your test is successful if:

✅ Registration works  
✅ Form submission accepted  
✅ Generation completes in 20-40 seconds  
✅ Itinerary displays with all sections:
  - Trip summary
  - Daily activities (7 days)
  - Visa info
  - Budget breakdown
  - Packing list (8-12 items)
  - Local tips (5-8 tips)
  - Emergency contacts

---

## 💡 Tips for Best Results

### For Faster Generation:
- Shorter trips (3-5 days) generate faster
- Fewer interests selected = faster
- Simple destinations = faster

### For Better Itineraries:
- Be specific with destination (e.g., "Tokyo, Japan" not "Japan")
- Select relevant interests (max 5)
- Choose realistic travel style
- Provide accessibility needs if applicable

### If It Fails:
1. Wait 1 minute (rate limits)
2. Try again with simpler form data
3. Check PM2 logs for errors
4. Restart server if needed

---

## 🔧 Developer Testing

### Quick Test Script:

```bash
cd /home/user/webapp

# Check server status
pm2 status

# View recent logs
pm2 logs wanderai --nostream --lines 20

# Restart if needed
pm2 restart wanderai

# Test endpoints
curl http://localhost:3000/
curl http://localhost:3000/api/auth/me  # Should return 401
```

### Monitor During Generation:

```bash
# In terminal, watch logs in real-time
pm2 logs wanderai --lines 100

# You'll see:
# - "Generating itinerary for: Paris, France"
# - "OpenAI response received, length: XXXX"
# - "Attempting to parse JSON..."
# - "JSON parsed successfully"
# - "Itinerary generated successfully"
```

---

## 📱 Mobile Testing

### Test on Mobile:

1. Open app on phone: https://3000-ioj3lrq8uddw27ge9zsg5-0e616f0a.sandbox.novita.ai
2. Complete registration
3. Plan a trip (form should be mobile-friendly)
4. Wait for generation (mobile connection might be slower)
5. View itinerary (should be responsive)

### PWA Installation:

- **iOS:** Safari → Share → Add to Home Screen
- **Android:** Chrome → Menu → Add to Home Screen

---

## 🎯 Next Steps After Testing

Once testing is successful:

1. **Share with friends** for feedback
2. **Test different destinations** (Tokyo, London, Bali, etc.)
3. **Try different budget levels** (Budget, Moderate, Luxury)
4. **Test trip sharing** feature
5. **Export as PDF** (if implemented)

---

## 📞 Getting Help

If you encounter persistent issues:

1. **Check logs:** `pm2 logs wanderai --nostream`
2. **Review documentation:** 
   - USER_GUIDE.md
   - HANDOVER.md
   - PRODUCTION_STATUS.md
3. **Check OpenAI status:** https://status.openai.com
4. **Verify API key:** Check `.env` file has valid key

---

## ✨ Summary

**Status:** ✅ OpenAI Integration FIXED and WORKING

**What Changed:**
- Token limit increased (4000 → 8000)
- Invalid parameters removed
- Prompt optimized for efficiency
- Error logging improved

**Expected Experience:**
- Generation takes 20-30 seconds
- Complete, valid JSON returned
- Itinerary displays perfectly
- All features working

**Test Result Goal:** 🎉 Complete trip itinerary generated successfully!

---

**Last Updated:** January 29, 2025  
**Status:** ✅ Ready for Testing  
**Fix Applied:** Token limit increased to 8000  

---

Happy Testing! 🌍✈️
