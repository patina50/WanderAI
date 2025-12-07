'use client';

import Link from 'next/link';
import { Plane, MapPin, DollarSign, Shield, Calendar, Users, Sparkles, ChevronRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Plane className="h-8 w-8 text-primary-500" />
              <span className="text-2xl font-bold text-gray-900">WanderAI</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link 
                href="/login" 
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                Sign In
              </Link>
              <Link 
                href="/register" 
                className="btn-primary"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="page-container pt-20 pb-16 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center space-x-2 mb-6">
            <Sparkles className="h-6 w-6 text-primary-500" />
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wide">
              Powered by TrainovaAItools Ecosystem
            </span>
          </div>
          
          <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-6">
            Your Journey,
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500">
              Intelligently Designed.
            </span>
          </h1>
          
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Plan trips with automated visa checks, budget tracking, and AI-curated daily itineraries.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/register" className="btn-primary flex items-center space-x-2 text-lg">
              <span>Plan New Trip</span>
              <ChevronRight className="h-5 w-5" />
            </Link>
            <Link href="/login" className="btn-outline text-lg">
              Sign In to Dashboard
            </Link>
          </div>
        </div>

        {/* Popular Destinations Showcase - NO IMAGES */}
        <div className="mt-16 max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Popular Destinations</h2>
            <p className="text-gray-600">AI-powered itineraries for these amazing places</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Paris */}
            <div className="bg-gradient-to-br from-pink-500 to-purple-600 rounded-2xl p-8 text-white shadow-xl hover:shadow-2xl transition-all hover:scale-105 cursor-pointer">
              <div className="text-5xl mb-4">🗼</div>
              <h3 className="text-2xl font-bold mb-2">Paris, France</h3>
              <p className="text-sm opacity-90 mb-4">Explore the City of Light with AI-curated romantic experiences</p>
              <div className="flex items-center space-x-2 text-sm">
                <span className="bg-white/20 px-3 py-1 rounded-full">Culture</span>
                <span className="bg-white/20 px-3 py-1 rounded-full">Romance</span>
              </div>
            </div>

            {/* Dubai */}
            <div className="bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl p-8 text-white shadow-xl hover:shadow-2xl transition-all hover:scale-105 cursor-pointer">
              <div className="text-5xl mb-4">🏙️</div>
              <h3 className="text-2xl font-bold mb-2">Dubai, UAE</h3>
              <p className="text-sm opacity-90 mb-4">Experience luxury and innovation in the desert metropolis</p>
              <div className="flex items-center space-x-2 text-sm">
                <span className="bg-white/20 px-3 py-1 rounded-full">Luxury</span>
                <span className="bg-white/20 px-3 py-1 rounded-full">Shopping</span>
              </div>
            </div>

            {/* Tokyo */}
            <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl p-8 text-white shadow-xl hover:shadow-2xl transition-all hover:scale-105 cursor-pointer">
              <div className="text-5xl mb-4">🗾</div>
              <h3 className="text-2xl font-bold mb-2">Tokyo, Japan</h3>
              <p className="text-sm opacity-90 mb-4">Discover ancient traditions meets futuristic technology</p>
              <div className="flex items-center space-x-2 text-sm">
                <span className="bg-white/20 px-3 py-1 rounded-full">Culture</span>
                <span className="bg-white/20 px-3 py-1 rounded-full">Food</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="page-container py-16 bg-white">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Everything You Need to Plan the Perfect Trip
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Powerful AI-driven features to make travel planning effortless and enjoyable
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="card hover:scale-105 transition-transform duration-200">
            <div className="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
              <Sparkles className="h-6 w-6 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">AI-Powered Itineraries</h3>
            <p className="text-gray-600">
              Get personalized day-by-day plans generated by advanced AI, tailored to your preferences and budget.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="card hover:scale-105 transition-transform duration-200">
            <div className="h-12 w-12 bg-secondary-100 rounded-lg flex items-center justify-center mb-4">
              <Shield className="h-6 w-6 text-secondary-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Automated Visa Checks</h3>
            <p className="text-gray-600">
              Instantly know visa requirements based on your passport and destination. No more confusion.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="card hover:scale-105 transition-transform duration-200">
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Smart Budget Tracking</h3>
            <p className="text-gray-600">
              Get detailed cost breakdowns and estimates in local currency for every aspect of your trip.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="card hover:scale-105 transition-transform duration-200">
            <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <Calendar className="h-6 w-6 text-orange-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Flexible Planning</h3>
            <p className="text-gray-600">
              Choose your travel style, duration, and interests. The AI adapts to create your perfect itinerary.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="card hover:scale-105 transition-transform duration-200">
            <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Share & Collaborate</h3>
            <p className="text-gray-600">
              Share your itineraries with travel companions via unique links. Plan together, travel better.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="card hover:scale-105 transition-transform duration-200">
            <div className="h-12 w-12 bg-pink-100 rounded-lg flex items-center justify-center mb-4">
              <MapPin className="h-6 w-6 text-pink-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Local Tips & Insights</h3>
            <p className="text-gray-600">
              Receive cultural etiquette, local customs, and insider tips for every destination you visit.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="page-container py-20">
        <div className="gradient-bg rounded-3xl p-12 text-center text-white shadow-2xl">
          <h2 className="text-4xl font-bold mb-4">Ready to Start Your Adventure?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of travelers using AI to plan their perfect trips
          </p>
          <Link href="/register" className="inline-flex items-center space-x-2 bg-white text-primary-600 hover:bg-gray-100 font-semibold py-4 px-8 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl">
            <span>Get Started Free</span>
            <ChevronRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="page-container text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Plane className="h-6 w-6 text-primary-400" />
            <span className="text-xl font-bold">WanderAI</span>
          </div>
          <p className="text-gray-400 text-sm mb-2">
            © 2025 TrainovaAItools Ecosystem. All rights reserved.
          </p>
          <p className="text-gray-500 text-xs">
            Smart Travel Planning Powered by AI
          </p>
        </div>
      </footer>
    </div>
  );
}
