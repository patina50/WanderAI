#!/bin/bash

# WanderAI Production Test Suite
# Tests all critical functionality

echo "╔════════════════════════════════════════════════════════╗"
echo "║        WanderAI Production Test Suite v1.0             ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

BASE_URL="http://localhost:3000"
TESTS_PASSED=0
TESTS_FAILED=0

# Function to test endpoint
test_endpoint() {
    local name="$1"
    local url="$2"
    local expected="$3"
    
    echo -n "Testing $name... "
    response=$(curl -s -o /dev/null -w "%{http_code}" "$url")
    
    if [ "$response" = "$expected" ]; then
        echo "✅ PASSED (HTTP $response)"
        ((TESTS_PASSED++))
    else
        echo "❌ FAILED (Expected $expected, got $response)"
        ((TESTS_FAILED++))
    fi
}

# Function to test page content
test_content() {
    local name="$1"
    local url="$2"
    local search_term="$3"
    
    echo -n "Testing $name content... "
    content=$(curl -s "$url")
    
    if echo "$content" | grep -q "$search_term"; then
        echo "✅ PASSED (Found: $search_term)"
        ((TESTS_PASSED++))
    else
        echo "❌ FAILED (Not found: $search_term)"
        ((TESTS_FAILED++))
    fi
}

echo "📡 Testing Frontend Pages..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

test_endpoint "Homepage" "$BASE_URL/" "200"
test_content "Homepage Title" "$BASE_URL/" "WanderAI"
test_content "Homepage CTA" "$BASE_URL/" "Plan New Trip"

test_endpoint "Register Page" "$BASE_URL/register" "200"
test_content "Register Form" "$BASE_URL/register" "Create Your Account"

test_endpoint "Login Page" "$BASE_URL/login" "200"
test_content "Login Form" "$BASE_URL/login" "Sign In"

test_endpoint "Dashboard" "$BASE_URL/dashboard" "200"
test_content "Dashboard Content" "$BASE_URL/dashboard" "Dashboard"

test_endpoint "Trip Planner" "$BASE_URL/planner" "200"
test_content "Planner Form" "$BASE_URL/planner" "Plan Your Perfect Trip"

echo ""
echo "🔌 Testing API Endpoints..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

test_endpoint "Auth - Me (No token)" "$BASE_URL/api/auth/me" "401"
test_endpoint "Trips List (No auth)" "$BASE_URL/api/trips" "401"
test_endpoint "AI Generate (No auth)" "$BASE_URL/api/ai/generate" "401"

echo ""
echo "📁 Testing Static Assets..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

test_endpoint "PWA Manifest" "$BASE_URL/manifest.json" "200"
test_endpoint "Favicon" "$BASE_URL/icons/icon-192x192.png" "200"

echo ""
echo "🔍 Testing Environment..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ -f ".env" ]; then
    echo "✅ Environment file exists"
    ((TESTS_PASSED++))
    
    if grep -q "OPENAI_API_KEY=sk-" .env; then
        key_length=$(grep "OPENAI_API_KEY=" .env | cut -d= -f2 | wc -c)
        echo "✅ OpenAI API key configured (length: $((key_length-1)))"
        ((TESTS_PASSED++))
    else
        echo "❌ OpenAI API key not configured"
        ((TESTS_FAILED++))
    fi
else
    echo "❌ Environment file missing"
    ((TESTS_FAILED++))
fi

if [ -f "wanderai.db" ] || [ -f "data/wanderai.db" ]; then
    if [ -f "wanderai.db" ]; then
        size=$(du -h wanderai.db | cut -f1)
    else
        size=$(du -h data/wanderai.db | cut -f1)
    fi
    echo "✅ Database exists (size: $size)"
    ((TESTS_PASSED++))
else
    echo "⚠️  Database will be created on first registration"
    ((TESTS_PASSED++))
fi

echo ""
echo "╔════════════════════════════════════════════════════════╗"
echo "║                    Test Results                         ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""
echo "  ✅ Tests Passed: $TESTS_PASSED"
echo "  ❌ Tests Failed: $TESTS_FAILED"
echo "  📊 Total Tests:  $((TESTS_PASSED + TESTS_FAILED))"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
    echo "  🎉 ALL TESTS PASSED! Application is production ready."
    echo ""
    exit 0
else
    echo "  ⚠️  Some tests failed. Please review the output above."
    echo ""
    exit 1
fi
