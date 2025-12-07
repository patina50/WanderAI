'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plane, Calendar, Users, DollarSign, MapPin, Clock, Info, Package, Lightbulb, Phone, Loader2, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { Trip } from '@/lib/types';
import { formatDate } from '@/lib/utils/helpers';

export default function SharedTripPage({ params }: { params: { token: string } }) {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTrip();
  }, [params.token]);

  const loadTrip = async () => {
    try {
      const response = await fetch(`/api/shared/${params.token}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load trip');
      }

      setTrip(data.data.trip);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getActivityIcon = (type: string, title: string = '') => {
    const lowerType = type.toLowerCase();
    const lowerTitle = title.toLowerCase();
    
    // Priority: Check title first for specific keywords
    // FLIGHTS
    if (lowerTitle.includes('flight') || lowerTitle.includes('fly') || lowerTitle.includes('airport') || lowerTitle.includes('plane')) {
      return '✈️';
    }
    
    // TRAINS (High priority - most specific)
    if (lowerTitle.includes('train') || lowerTitle.includes('railway') || lowerTitle.includes('eurostar') || 
        lowerTitle.includes('tgv') || lowerTitle.includes('ice') || lowerTitle.includes('shinkansen') ||
        lowerTitle.includes('rail') || lowerTitle.includes('bullet train')) {
      return '🚆';
    }
    
    // BUSES
    if (lowerTitle.includes('bus') || lowerTitle.includes('coach')) {
      return '🚌';
    }
    
    // BICYCLES
    if (lowerTitle.includes('bicycle') || lowerTitle.includes('bike') || lowerTitle.includes('cycling') || lowerTitle.includes('cycle')) {
      return '🚴';
    }
    
    // TAXIS/RIDE SHARES
    if (lowerTitle.includes('taxi') || lowerTitle.includes('uber') || lowerTitle.includes('lyft') || lowerTitle.includes('grab') || lowerTitle.includes('cab')) {
      return '🚕';
    }
    
    // CAR RENTAL/DRIVING (Lower priority than trains)
    if (lowerTitle.includes('car rental') || lowerTitle.includes('rent a car') || lowerTitle.includes('rental car')) {
      return '🚗';
    }
    
    // BOATS/FERRIES
    if (lowerTitle.includes('boat') || lowerTitle.includes('ferry') || lowerTitle.includes('cruise') || lowerTitle.includes('yacht') || lowerTitle.includes('ship')) {
      return '⛴️';
    }
    
    // METRO/SUBWAY
    if (lowerTitle.includes('metro') || lowerTitle.includes('subway') || lowerTitle.includes('underground') || lowerTitle.includes('tube')) {
      return '🚇';
    }
    
    // WALKING
    if (lowerTitle.includes('walk') || lowerTitle.includes('walking') || lowerTitle.includes('on foot')) {
      return '🚶';
    }
    
    // Check type second
    switch (lowerType) {
      case 'food':
      case 'restaurant':
      case 'dining':
      case 'breakfast':
      case 'lunch':
      case 'dinner':
        return '🍽️';
      case 'transport':
      case 'transportation':
        // Check title once more for 'drive' keyword
        if (lowerTitle.includes('drive')) return '🚗';
        // Default to taxi instead of car for generic transport
        return '🚕';
      case 'accommodation':
      case 'hotel':
      case 'check-in':
      case 'check-out':
        return '🏨';
      case 'activity':
      case 'sightseeing':
      case 'tour':
        return '🎯';
      case 'museum':
      case 'gallery':
        return '🏛️';
      case 'shopping':
        return '🛍️';
      case 'nature':
      case 'park':
        return '🌳';
      case 'beach':
        return '🏖️';
      case 'nightlife':
      case 'bar':
      case 'club':
        return '🎭';
      default:
        return '📍';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary-500" />
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Trip Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'This trip link is invalid or expired'}</p>
          <Link href="/" className="btn-primary">
            Plan Your Own Trip
          </Link>
        </div>
      </div>
    );
  }

  const itinerary = trip.itinerary_data;

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      {/* Header */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="flex items-center space-x-2">
              <Plane className="h-8 w-8 text-primary-500" />
              <span className="text-2xl font-bold text-gray-900">WanderAI</span>
            </Link>
            <Link href="/register" className="btn-primary flex items-center space-x-2">
              <span>Plan Your Trip</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Shared Badge */}
      <div className="bg-gradient-to-r from-primary-500 to-secondary-500 text-white py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-semibold">📤 This trip was shared with you • Plan your own with WanderAI</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="page-container py-8">
        {/* Trip Header */}
        <div className="card mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{trip.trip_name}</h1>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="flex items-center space-x-3">
              <MapPin className="h-5 w-5 text-primary-500" />
              <div>
                <div className="text-sm text-gray-500">Destination</div>
                <div className="font-semibold text-gray-900">{trip.destination}</div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Calendar className="h-5 w-5 text-primary-500" />
              <div>
                <div className="text-sm text-gray-500">Dates</div>
                <div className="font-semibold text-gray-900">{formatDate(trip.start_date)} • {trip.duration} days</div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Users className="h-5 w-5 text-primary-500" />
              <div>
                <div className="text-sm text-gray-500">Travelers</div>
                <div className="font-semibold text-gray-900 capitalize">{trip.travelers}</div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <DollarSign className="h-5 w-5 text-primary-500" />
              <div>
                <div className="text-sm text-gray-500">Budget</div>
                <div className="font-semibold text-gray-900 capitalize">{trip.budget_level}</div>
              </div>
            </div>
          </div>

          <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <DollarSign className="h-5 w-5 text-primary-600 mt-0.5" />
              <div>
                <div className="font-semibold text-primary-900 mb-1">Estimated Total Cost</div>
                <div className="text-2xl font-bold text-primary-700">{itinerary.trip_summary.total_estimate}</div>
                <div className="text-sm text-primary-600 mt-1">{itinerary.trip_summary.currency || trip.currency_symbol} • {itinerary.trip_summary.duration}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Visa Information */}
        <div className="card mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
            <Info className="h-6 w-6 mr-2 text-secondary-500" />
            Visa Requirements ({trip.passport_country} Passport)
          </h2>
          
          <div className={`p-4 rounded-lg border-2 ${
            itinerary.visa_info.required 
              ? 'border-orange-200 bg-orange-50' 
              : 'border-green-200 bg-green-50'
          }`}>
            <div className="flex items-start space-x-3">
              {itinerary.visa_info.required ? (
                <AlertCircle className="h-6 w-6 text-orange-600 mt-0.5" />
              ) : (
                <CheckCircle className="h-6 w-6 text-green-600 mt-0.5" />
              )}
              <div>
                <div className={`font-semibold text-lg mb-2 ${
                  itinerary.visa_info.required ? 'text-orange-900' : 'text-green-900'
                }`}>
                  {itinerary.visa_info.required ? 'Visa Required' : 'No Visa Required'}
                </div>
                <p className={itinerary.visa_info.required ? 'text-orange-700' : 'text-green-700'}>
                  {itinerary.visa_info.details}
                </p>
                {itinerary.visa_info.cost && (
                  <div className="mt-2 text-sm">
                    <span className="font-semibold">Cost:</span> {itinerary.visa_info.cost}
                  </div>
                )}
                {itinerary.visa_info.processing_time && (
                  <div className="text-sm">
                    <span className="font-semibold">Processing Time:</span> {itinerary.visa_info.processing_time}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Daily Itinerary */}
        <div className="card mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Calendar className="h-6 w-6 mr-2 text-secondary-500" />
            Day-by-Day Itinerary
          </h2>

          <div className="space-y-8">
            {itinerary.daily_itinerary.map((day, dayIndex) => (
              <div key={dayIndex} className="border-l-4 border-primary-500 pl-6">
                <div className="mb-4">
                  <div className="text-sm text-gray-500">Day {day.day}</div>
                  <div className="text-xl font-bold text-gray-900">{formatDate(day.date, 'EEEE, MMM dd, yyyy')}</div>
                </div>

                <div className="space-y-4">
                  {day.activities.map((activity, actIndex) => (
                    <div key={actIndex} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start space-x-4">
                        <div className="text-2xl flex-shrink-0">{getActivityIcon(activity.type, activity.title)}</div>
                        
                        <div className="flex-1">
                          {/* Different layout for accommodation vs other activities */}
                          {activity.type.toLowerCase() === 'accommodation' || activity.type.toLowerCase() === 'hotel' ? (
                            // Accommodation layout - cost below title
                            <>
                              <div className="flex items-center space-x-3 mb-2">
                                <Clock className="h-4 w-4 text-gray-400" />
                                <span className="font-semibold text-gray-900">{activity.time}</span>
                                {activity.duration && (
                                  <span className="text-sm text-gray-500">({activity.duration})</span>
                                )}
                              </div>

                              <h3 className="text-lg font-semibold text-gray-900 mb-2">{activity.title}</h3>
                              
                              {activity.cost && (
                                <div className="text-primary-600 font-semibold mb-2">{activity.cost}</div>
                              )}
                            </>
                          ) : (
                            // Other activities - cost on right
                            <>
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center space-x-3">
                                  <Clock className="h-4 w-4 text-gray-400" />
                                  <span className="font-semibold text-gray-900">{activity.time}</span>
                                  {activity.duration && (
                                    <span className="text-sm text-gray-500">({activity.duration})</span>
                                  )}
                                </div>
                                {activity.cost && (
                                  <div className="text-primary-600 font-semibold whitespace-nowrap">{activity.cost}</div>
                                )}
                              </div>

                              <h3 className="text-lg font-semibold text-gray-900 mb-2">{activity.title}</h3>
                            </>
                          )}
                          
                          <p className="text-gray-600 mb-2">{activity.description}</p>

                          {activity.location && (
                            <div className="flex items-center text-sm text-gray-500 mb-2">
                              <MapPin className="h-4 w-4 mr-1" />
                              {activity.location}
                            </div>
                          )}

                          {activity.tips && (
                            <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm text-blue-700">
                              <Lightbulb className="h-4 w-4 inline mr-1" />
                              <strong>Tip:</strong> {activity.tips}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Budget Breakdown */}
        <div className="card mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <DollarSign className="h-6 w-6 mr-2 text-secondary-500" />
            Budget Breakdown
          </h2>

          <div className="space-y-4">
            <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
              <span className="text-gray-700">🏨 Accommodation</span>
              <span className="font-semibold text-gray-900">{itinerary.budget_breakdown.accommodation}</span>
            </div>
            <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
              <span className="text-gray-700">🍽️ Food & Dining</span>
              <span className="font-semibold text-gray-900">{itinerary.budget_breakdown.food}</span>
            </div>
            <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
              <span className="text-gray-700">🎯 Activities</span>
              <span className="font-semibold text-gray-900">{itinerary.budget_breakdown.activities}</span>
            </div>
            <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
              <span className="text-gray-700">🚗 Transportation</span>
              <span className="font-semibold text-gray-900">{itinerary.budget_breakdown.transport}</span>
            </div>
            <div className="flex justify-between p-4 bg-primary-100 rounded-lg border-2 border-primary-300">
              <span className="text-primary-900 font-semibold text-lg">Total Estimated Cost</span>
              <span className="font-bold text-primary-700 text-xl">{itinerary.budget_breakdown.total || itinerary.trip_summary.total_estimate}</span>
            </div>
          </div>
        </div>

        {/* Packing List */}
        <div className="card mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Package className="h-6 w-6 mr-2 text-secondary-500" />
            Packing List
          </h2>

          <div className="grid md:grid-cols-2 gap-3">
            {itinerary.packing_list.map((item, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-gray-700">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Local Tips */}
        <div className="card mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Lightbulb className="h-6 w-6 mr-2 text-secondary-500" />
            Local Tips & Cultural Etiquette
          </h2>

          <div className="space-y-3">
            {itinerary.local_tips.map((tip, index) => (
              <div key={index} className="flex items-start space-x-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <span className="text-blue-900">{tip}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Contacts */}
        {itinerary.emergency_contacts && (
          <div className="card mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <Phone className="h-6 w-6 mr-2 text-secondary-500" />
              Emergency Contacts
            </h2>

            <div className="space-y-3">
              {itinerary.emergency_contacts.police && (
                <div className="flex justify-between p-4 bg-red-50 border border-red-200 rounded-lg">
                  <span className="text-red-900 font-semibold">🚨 Police</span>
                  <span className="text-red-700 font-mono">{itinerary.emergency_contacts.police}</span>
                </div>
              )}
              {itinerary.emergency_contacts.ambulance && (
                <div className="flex justify-between p-4 bg-red-50 border border-red-200 rounded-lg">
                  <span className="text-red-900 font-semibold">🚑 Ambulance</span>
                  <span className="text-red-700 font-mono">{itinerary.emergency_contacts.ambulance}</span>
                </div>
              )}
              {itinerary.emergency_contacts.embassy && (
                <div className="flex justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <span className="text-blue-900 font-semibold">🏛️ Embassy</span>
                  <span className="text-blue-700">{itinerary.emergency_contacts.embassy}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="card bg-gradient-to-r from-primary-500 to-secondary-500 text-white text-center">
          <h2 className="text-2xl font-bold mb-4">Love this itinerary?</h2>
          <p className="text-lg mb-6 opacity-90">Plan your own perfect trip with WanderAI's AI-powered travel planner</p>
          <Link href="/register" className="inline-block bg-white text-primary-600 hover:bg-gray-100 font-semibold py-4 px-8 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl">
            Start Planning Your Trip →
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-12">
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
