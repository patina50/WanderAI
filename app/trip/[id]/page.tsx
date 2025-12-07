'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Plane, Calendar, Users, DollarSign, MapPin, Clock, Info, Package, 
  Lightbulb, Phone, Share2, FileDown, Loader2, ArrowLeft, CheckCircle, 
  AlertCircle, Edit, Trash2, ExternalLink
} from 'lucide-react';
import { Trip } from '@/lib/types';
import { formatDate } from '@/lib/utils/helpers';
import { getCountryFlag, getVenueImage, getBackupImage } from '@/lib/utils/country-flags';
import { generateProfessionalPDF } from '@/lib/utils/pdf-generator';

// Get booking link
const getBookingLink = (locationName: string, city: string, type: string): string => {
  const query = encodeURIComponent(`${locationName} ${city}`);
  
  if (type === 'accommodation' || type === 'hotel') {
    return `https://www.booking.com/search.html?ss=${query}`;
  }
  
  if (type === 'food' || type === 'restaurant') {
    return `https://www.google.com/maps/search/${query}`;
  }
  
  return `https://www.tripadvisor.com/Search?q=${query}`;
};

export default function TripDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState(1);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    loadTrip();
  }, [params.id]);

  const loadTrip = async () => {
    try {
      const response = await fetch(`/api/trips/${params.id}`);
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error(data.error || 'Failed to load trip');
      }

      setTrip(data.data.trip);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      const response = await fetch(`/api/trips/${params.id}/share`, {
        method: 'POST',
      });
      const data = await response.json();

      if (response.ok) {
        const fullUrl = `${window.location.origin}/shared/${data.data.shareToken}`;
        setShareUrl(fullUrl);
        setShowShareModal(true);
      } else {
        alert('Failed to generate share link: ' + (data.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Share error:', err);
      alert('Failed to generate share link');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/trips/${params.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('Trip deleted successfully');
        router.push('/dashboard');
      } else {
        const data = await response.json();
        alert('Failed to delete trip: ' + (data.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete trip');
    }
  };

  const handleDownloadPDF = async () => {
    if (!trip) return;
    
    setIsGeneratingPDF(true);
    try {
      await generateProfessionalPDF(trip);
    } catch (error) {
      console.error('PDF generation error:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    alert('Link copied to clipboard!');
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
        // Default to car only if no other transport mode detected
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
          <p className="text-gray-600 mb-6">{error || 'This trip does not exist'}</p>
          <Link href="/dashboard" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const itinerary = trip.itinerary_data;
  const destinationCity = trip.destination.split(',')[0].trim();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Header */}
      <div 
        className="relative h-96 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('https://source.unsplash.com/1600x900/?${destinationCity.replace(/\s+/g, '+')},travel,city')`
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-900/70" />
        
        <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-between py-8">
          {/* Top navigation */}
          <div className="flex items-center justify-between">
            <Link 
              href="/dashboard" 
              className="flex items-center space-x-2 text-white hover:text-gray-200 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back to Dashboard</span>
            </Link>
            
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/planner"
                className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 text-white px-3 sm:px-4 py-2 rounded-lg backdrop-blur-sm transition-all"
              >
                <Edit className="h-4 w-4" />
                <span className="text-sm sm:text-base">Edit</span>
              </Link>
              
              <button
                onClick={handleShare}
                className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 text-white px-3 sm:px-4 py-2 rounded-lg backdrop-blur-sm transition-all"
              >
                <Share2 className="h-4 w-4" />
                <span className="text-sm sm:text-base">Share</span>
              </button>
              
              <button
                onClick={handleDownloadPDF}
                disabled={isGeneratingPDF}
                className="flex items-center space-x-2 bg-primary-500 hover:bg-primary-600 text-white px-3 sm:px-4 py-2 rounded-lg transition-all disabled:opacity-50"
              >
                {isGeneratingPDF ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm sm:text-base">Generating...</span>
                  </>
                ) : (
                  <>
                    <FileDown className="h-4 w-4" />
                    <span className="text-sm sm:text-base hidden sm:inline">Download PDF</span>
                    <span className="text-sm sm:hidden">PDF</span>
                  </>
                )}
              </button>
              
              <button
                onClick={() => setShowDeleteModal(true)}
                className="flex items-center space-x-2 bg-red-500/80 hover:bg-red-600 text-white px-3 sm:px-4 py-2 rounded-lg transition-all"
              >
                <Trash2 className="h-4 w-4" />
                <span className="text-sm sm:text-base">Delete</span>
              </button>
            </div>
          </div>
          
          {/* Trip Title */}
          <div className="text-white">
            <div className="flex items-center space-x-2 mb-3">
              <span className="text-xs sm:text-sm font-semibold bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/30 shadow-lg">
                Powered by TrainovaAItools Ecosystem
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4 drop-shadow-lg">{trip.trip_name}</h1>
            <p className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 drop-shadow-md">
              {trip.destination}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 md:gap-3 text-xs sm:text-sm">
              <div className="flex items-center space-x-1 sm:space-x-2 bg-white/30 backdrop-blur-md px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg border-2 border-white/50 shadow-lg">
                <Calendar className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0 drop-shadow-md" />
                <span className="font-bold whitespace-nowrap drop-shadow-md text-xs sm:text-sm">{formatDate(trip.start_date)}</span>
              </div>
              <div className="flex items-center space-x-1 sm:space-x-2 bg-white/30 backdrop-blur-md px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg border-2 border-white/50 shadow-lg">
                <Clock className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0 drop-shadow-md" />
                <span className="font-bold whitespace-nowrap drop-shadow-md text-xs sm:text-sm">{trip.duration} days</span>
              </div>
              <div className="flex items-center space-x-1 sm:space-x-2 bg-white/30 backdrop-blur-md px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg border-2 border-white/50 shadow-lg">
                <Users className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0 drop-shadow-md" />
                <span className="font-bold capitalize whitespace-nowrap drop-shadow-md text-xs sm:text-sm">{trip.travelers}</span>
              </div>
              <div className="flex items-center space-x-1 sm:space-x-2 bg-white/30 backdrop-blur-md px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg border-2 border-white/50 shadow-lg">
                <DollarSign className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0 drop-shadow-md" />
                <span className="font-bold capitalize whitespace-nowrap drop-shadow-md text-xs sm:text-sm">{trip.budget_level}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Itinerary */}
          <div className="lg:col-span-2 space-y-6">
            {/* Day Tabs - Grid Layout for Mobile */}
            <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
              <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">Select Day</h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-2 sm:gap-3">
                {itinerary.daily_itinerary?.map((day: any) => (
                  <button
                    key={day.day}
                    onClick={() => setSelectedDay(day.day)}
                    type="button"
                    className={`px-4 py-3 rounded-lg font-semibold text-sm sm:text-base transition-all cursor-pointer touch-manipulation min-h-[48px] flex items-center justify-center ${
                      selectedDay === day.day
                        ? 'bg-primary-500 text-white shadow-lg ring-2 ring-primary-300'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200 active:bg-gray-300 shadow-sm'
                    }`}
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                  >
                    Day {day.day}
                  </button>
                ))}
              </div>
            </div>

            {/* Daily Activities */}
            {itinerary.daily_itinerary
              ?.filter((day: any) => day.day === selectedDay)
              .map((day: any) => (
                <div key={day.day} className="space-y-4">
                  <div className="bg-white rounded-xl shadow-sm p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Day {day.day}
                    </h2>
                    <p className="text-base font-medium text-gray-700 mb-6">{day.date}</p>
                    
                    <div className="space-y-6">
                      {day.activities.map((activity: any, idx: number) => {
                        const venueImage = getVenueImage(activity.location, destinationCity);
                        const bookingUrl = getBookingLink(activity.title, destinationCity, activity.type);
                        
                        return (
                          <div
                            key={idx}
                            className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
                          >
                            {/* Activity Header - NO IMAGES, just info */}
                            <div className="relative bg-gradient-to-br from-blue-50 to-indigo-50 p-4 sm:p-6 border-b-4 border-primary-500">
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center space-x-3 flex-1">
                                  <div className="text-3xl sm:text-4xl flex-shrink-0">{getActivityIcon(activity.type, activity.title)}</div>
                                  <div className="flex-1">
                                    <div className="text-xs sm:text-sm font-semibold text-primary-700 uppercase tracking-wide">
                                      {activity.type}
                                    </div>
                                    <div className="text-base sm:text-lg font-bold text-gray-900 mt-1">
                                      {activity.time}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <div className="text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">Duration</div>
                                  <div className="text-base sm:text-lg font-bold text-gray-900 whitespace-nowrap">{activity.duration}</div>
                                </div>
                              </div>
                            </div>
                            
                            {/* Activity Details */}
                            <div className="p-4 sm:p-6 bg-white">
                              {/* Check if this is accommodation - use different layout */}
                              {activity.type.toLowerCase() === 'accommodation' || activity.type.toLowerCase() === 'hotel' ? (
                                // Accommodation layout - cost below title
                                <div className="mb-3">
                                  <div className="flex items-start space-x-3">
                                    <span className="text-2xl flex-shrink-0">{getActivityIcon(activity.type, activity.title)}</span>
                                    <div className="flex-1">
                                      <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                                        {activity.title}
                                      </h3>
                                      <p className="text-xs sm:text-sm font-semibold text-gray-600 capitalize mt-1">{activity.type}</p>
                                      <div className="mt-2">
                                        <span className="text-base sm:text-lg font-bold text-primary-600 block">
                                          {activity.cost}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                // Other activities - cost on right
                                <div className="flex items-start justify-between gap-3 mb-3">
                                  <div className="flex items-start space-x-3 flex-1">
                                    <span className="text-2xl flex-shrink-0">{getActivityIcon(activity.type, activity.title)}</span>
                                    <div className="flex-1">
                                      <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                                        {activity.title}
                                      </h3>
                                      <p className="text-xs sm:text-sm font-semibold text-gray-600 capitalize mt-1">{activity.type}</p>
                                    </div>
                                  </div>
                                  <div className="flex-shrink-0 text-right">
                                    <span className="text-base sm:text-lg font-bold text-primary-600 whitespace-nowrap block">
                                      {activity.cost}
                                    </span>
                                  </div>
                                </div>
                              )}
                              
                              <p className="text-gray-800 mb-4 leading-relaxed">{activity.description}</p>
                              
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-gray-200">
                                <div className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                                  <MapPin className="h-4 w-4 text-primary-500" />
                                  <span>{activity.location}</span>
                                </div>
                                
                                <a
                                  href={bookingUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 font-semibold transition-colors"
                                >
                                  <span>View Details</span>
                                  <ExternalLink className="h-4 w-4" />
                                </a>
                              </div>
                              
                              {activity.tips && (
                                <div className="mt-4 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                                  <div className="flex items-start space-x-2">
                                    <Lightbulb className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                    <p className="text-sm font-medium text-blue-900 leading-relaxed">{activity.tips}</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
          </div>

          {/* Right Column - Info Panels */}
          <div className="space-y-6">
            {/* Visa Information */}
            {itinerary.visa_info && (
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
                <div className="flex items-center space-x-2 sm:space-x-3 mb-4">
                  <div className="h-10 w-10 sm:h-12 sm:w-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Info className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">Visa Guide</h3>
                </div>
                
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 p-3 sm:p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                    <div className="flex items-center space-x-2 sm:space-x-3">
                      <div 
                        className="text-4xl sm:text-6xl leading-none flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 flex-shrink-0" 
                        style={{
                          fontFamily: '"Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", "Apple Color Emoji", sans-serif',
                          WebkitFontSmoothing: 'antialiased',
                          MozOsxFontSmoothing: 'grayscale'
                        }}
                        title={trip.passport_country}
                      >
                        {getCountryFlag(trip.passport_country)}
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 uppercase">Passport From</p>
                        <p className="text-sm sm:text-base font-semibold text-gray-900">{trip.passport_country}</p>
                      </div>
                    </div>
                    <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 rotate-180 flex-shrink-0" />
                    <div className="flex items-center space-x-2 sm:space-x-3">
                      <div 
                        className="text-4xl sm:text-6xl leading-none flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 flex-shrink-0" 
                        style={{
                          fontFamily: '"Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", "Apple Color Emoji", sans-serif',
                          WebkitFontSmoothing: 'antialiased',
                          MozOsxFontSmoothing: 'grayscale'
                        }}
                        title={trip.destination}
                      >
                        {getCountryFlag(trip.destination)}
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 uppercase">Visiting</p>
                        <p className="text-sm sm:text-base font-semibold text-gray-900">{trip.destination}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium mb-3 ${
                      itinerary.visa_info.required 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {itinerary.visa_info.required ? <AlertCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                      <span>Visa {itinerary.visa_info.required ? 'Required' : 'Not Required'}</span>
                    </div>
                    
                    <p className="text-gray-700 text-sm sm:text-base leading-relaxed mb-3">
                      {itinerary.visa_info.details}
                    </p>
                    
                    {itinerary.visa_info.cost && itinerary.visa_info.cost !== 'N/A' && (
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-0 p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm sm:text-base text-gray-600">Visa Cost:</span>
                        <span className="text-base sm:text-lg font-bold text-gray-900">{itinerary.visa_info.cost}</span>
                      </div>
                    )}
                    
                    {itinerary.visa_info.processing_time && itinerary.visa_info.processing_time !== 'N/A' && (
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-0 p-3 bg-gray-50 rounded-lg mt-2">
                        <span className="text-sm sm:text-base text-gray-600">Processing Time:</span>
                        <span className="text-base sm:text-lg font-bold text-gray-900">{itinerary.visa_info.processing_time}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Budget Breakdown */}
            {itinerary.budget_breakdown && (
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
                <div className="flex items-center space-x-2 sm:space-x-3 mb-4">
                  <div className="h-10 w-10 sm:h-12 sm:w-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">Budget Overview</h3>
                </div>
                
                <div className="space-y-2 sm:space-y-3">
                  {Object.entries(itinerary.budget_breakdown)
                    .filter(([key]) => key !== 'total')
                    .map(([category, amount]: [string, any]) => (
                      <div key={category} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-gray-50 rounded-lg gap-1 sm:gap-0">
                        <span className="text-sm sm:text-base text-gray-700 capitalize font-medium">{category}</span>
                        <span className="text-base sm:text-lg text-gray-900 font-bold">{amount}</span>
                      </div>
                    ))}
                  
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-lg text-white mt-4 gap-1 sm:gap-0">
                    <span className="font-bold text-base sm:text-lg">Total Estimate</span>
                    <span className="font-bold text-xl sm:text-2xl">{itinerary.budget_breakdown.total}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Local Tips */}
            {itinerary.local_tips && itinerary.local_tips.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
                <div className="flex items-center space-x-2 sm:space-x-3 mb-4">
                  <div className="h-10 w-10 sm:h-12 sm:w-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Lightbulb className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">Local Tips & Cultural Etiquette</h3>
                </div>
                
                <ul className="space-y-2 sm:space-y-3">
                  {itinerary.local_tips.map((tip: string, idx: number) => (
                    <li key={idx} className="flex items-start space-x-2 sm:space-x-3 p-3 bg-purple-50 rounded-lg">
                      <span className="text-purple-600 font-bold text-base sm:text-lg flex-shrink-0">{idx + 1}.</span>
                      <span className="text-gray-700 text-sm sm:text-base leading-relaxed">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Packing List */}
            {itinerary.packing_list && itinerary.packing_list.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
                <div className="flex items-center space-x-2 sm:space-x-3 mb-4">
                  <div className="h-10 w-10 sm:h-12 sm:w-12 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Package className="h-5 w-5 sm:h-6 sm:w-6 text-orange-600" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">Packing List</h3>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                  {itinerary.packing_list.map((item: string, idx: number) => (
                    <div key={idx} className="flex items-center space-x-2 p-2 sm:p-3 bg-gray-50 rounded-lg">
                      <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 flex-shrink-0" />
                      <span className="text-gray-800 text-sm sm:text-base">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Emergency Contacts */}
            {itinerary.emergency_contacts && (
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
                <div className="flex items-center space-x-2 sm:space-x-3 mb-4">
                  <div className="h-10 w-10 sm:h-12 sm:w-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Phone className="h-5 w-5 sm:h-6 sm:w-6 text-red-600" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">Emergency Contacts</h3>
                </div>
                
                <div className="space-y-2 sm:space-y-3">
                  {Object.entries(itinerary.emergency_contacts).map(([service, contact]: [string, any]) => (
                    <div key={service} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3 sm:p-4 bg-red-50 rounded-lg">
                      <span className="text-sm sm:text-base text-gray-700 capitalize font-medium">{service}</span>
                      <span className="text-base sm:text-lg text-gray-900 font-bold">{contact}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowShareModal(false)}>
          <div className="bg-white rounded-xl p-8 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Share Your Trip</h3>
            <p className="text-gray-600 mb-6">Anyone with this link can view your itinerary</p>
            
            <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg mb-6">
              <input
                type="text"
                value={shareUrl}
                readOnly
                className="flex-1 bg-transparent border-none focus:outline-none text-sm"
              />
              <button
                onClick={handleCopyLink}
                className="btn-primary py-2"
              >
                Copy
              </button>
            </div>
            
            <button
              onClick={() => setShowShareModal(false)}
              className="w-full btn-outline"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowDeleteModal(false)}>
          <div className="bg-white rounded-xl p-8 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="text-center">
              <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="h-8 w-8 text-red-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Delete Trip?</h3>
              <p className="text-gray-600 mb-6">
                This action cannot be undone. Your trip will be permanently deleted.
              </p>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 btn-outline"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
