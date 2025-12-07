'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plane, Calendar, Users, DollarSign, MapPin, Globe, ArrowRight, ArrowLeft, Loader2, CheckCircle, Sparkles } from 'lucide-react';
import { COUNTRIES, INTERESTS, TRANSPORT_TYPES } from '@/lib/types';
import { useGeolocation } from '@/lib/hooks/useGeolocation';

export default function PlannerPage() {
  const router = useRouter();
  const geoLocation = useGeolocation();
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [error, setError] = useState('');
  
  // Auto-fill origin from geolocation
  useEffect(() => {
    if (!geoLocation.loading && geoLocation.city && geoLocation.country) {
      setFormData(prev => ({
        ...prev,
        origin: prev.origin || `${geoLocation.city}, ${geoLocation.country}`,
      }));
    }
  }, [geoLocation]);

  const [formData, setFormData] = useState({
    destination: '',
    origin: '',
    passport_country: '',
    start_date: '',
    duration: 7,
    budget_level: 'moderate' as 'budget' | 'moderate' | 'luxury',
    travelers: 'couple' as 'solo' | 'couple' | 'family' | 'friends',
    traveler_details: {
      adults: 2,
      children: 0,
      child_ages: [],
      infants: 0,
    },
    travel_style: 'balanced' as 'relaxed' | 'fast-paced' | 'balanced',
    interests: [] as string[],
    transport_types: [] as string[],
    accessibility: '',
  });

  const handleNext = () => {
    // Validation
    if (step === 1 && (!formData.destination || !formData.origin)) {
      setError('Please fill in all fields');
      return;
    }
    if (step === 2 && (!formData.passport_country || !formData.start_date || !formData.duration)) {
      setError('Please fill in all fields');
      return;
    }
    if (step === 4 && formData.interests.length === 0) {
      setError('Please select at least one interest');
      return;
    }
    if (step === 5 && formData.transport_types.length === 0) {
      setError('Please select at least one transport type');
      return;
    }
    
    setError('');
    setStep(step + 1);
  };

  const handleBack = () => {
    setError('');
    setStep(step - 1);
  };

  const handleInterestToggle = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const handleTransportToggle = (transport: string) => {
    setFormData(prev => ({
      ...prev,
      transport_types: prev.transport_types.includes(transport)
        ? prev.transport_types.filter(t => t !== transport)
        : [...prev.transport_types, transport]
    }));
  };

  const handleSubmit = async () => {
    setError('');
    setIsGenerating(true);
    setCountdown(60); // Reset countdown to 60 seconds

    // Start countdown timer - will keep counting even past 0
    const countdownInterval = setInterval(() => {
      setCountdown(prev => {
        // Keep counting down, but show "Still working..." message when it hits 0
        return prev - 1;
      });
    }, 1000);

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      clearInterval(countdownInterval); // Stop countdown on response

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate trip');
      }

      // Redirect to trip detail page
      router.push(`/trip/${data.data.trip.id}`);
    } catch (err: any) {
      clearInterval(countdownInterval); // Stop countdown on error
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      {/* Header */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <Link href="/dashboard" className="flex items-center space-x-2">
              <Plane className="h-8 w-8 text-primary-500" />
              <span className="text-2xl font-bold text-gray-900">WanderAI</span>
            </Link>
            <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="page-container py-12">
        <div className="max-w-3xl mx-auto">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Step {step} of 6</span>
              <span className="text-sm text-gray-500">{Math.round((step / 6) * 100)}% Complete</span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all duration-300"
                style={{ width: `${(step / 6) * 100}%` }}
              />
            </div>
          </div>

          {/* Form Card */}
          <div className="card">
            {/* Error Message */}
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
                {error}
              </div>
            )}

            {/* Step 1: Destination & Origin */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <MapPin className="h-12 w-12 text-primary-500 mx-auto mb-3" />
                  <h2 className="text-2xl font-bold text-gray-900">Where do you want to go?</h2>
                  <p className="text-gray-600 mt-2">Tell us about your journey</p>
                </div>

                <div>
                  <label className="label">Destination (City, Country) *</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g., Paris, France"
                    value={formData.destination}
                    onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                  />
                </div>

                <div>
                  <label className="label">Origin (Where are you traveling from?) *</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g., New York, USA"
                    value={formData.origin}
                    onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                  />
                </div>
              </div>
            )}

            {/* Step 2: Dates & Passport */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <Calendar className="h-12 w-12 text-primary-500 mx-auto mb-3" />
                  <h2 className="text-2xl font-bold text-gray-900">When are you traveling?</h2>
                  <p className="text-gray-600 mt-2">Plan your perfect dates</p>
                </div>

                <div>
                  <label className="label">Passport Country *</label>
                  <input
                    type="text"
                    list="countries"
                    className="input-field"
                    placeholder="Type or select your passport country"
                    value={formData.passport_country}
                    onChange={(e) => setFormData({ ...formData, passport_country: e.target.value })}
                  />
                  <datalist id="countries">
                    {COUNTRIES.map((country) => (
                      <option key={country} value={country} />
                    ))}
                  </datalist>
                  <p className="text-sm text-gray-500 mt-1">Type to search or enter any country. We'll check visa requirements.</p>
                </div>

                <div>
                  <label className="label">Start Date *</label>
                  <input
                    type="date"
                    className="input-field"
                    min={getTomorrowDate()}
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  />
                </div>

                <div>
                  <label className="label">Duration (days) *</label>
                  <input
                    type="number"
                    className="input-field"
                    min="1"
                    max="30"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value === '' ? '' : (parseInt(e.target.value) || 1) })}
                    onBlur={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 7 })}
                  />
                  <p className="text-sm text-gray-500 mt-1">Between 1 and 30 days (2-4 weeks recommended for longer trips)</p>
                </div>
              </div>
            )}

            {/* Step 3: Budget & Travel Style */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <DollarSign className="h-12 w-12 text-primary-500 mx-auto mb-3" />
                  <h2 className="text-2xl font-bold text-gray-900">Travel preferences</h2>
                  <p className="text-gray-600 mt-2">How do you like to travel?</p>
                </div>

                <div>
                  <label className="label">Budget Level *</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['budget', 'moderate', 'luxury'] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setFormData({ ...formData, budget_level: level })}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          formData.budget_level === level
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-center">
                          <div className="font-semibold text-gray-900 capitalize">{level}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            {level === 'budget' && 'Economical'}
                            {level === 'moderate' && 'Comfortable'}
                            {level === 'luxury' && 'Premium'}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label">Who's traveling? *</label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['solo', 'couple', 'family', 'friends'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, travelers: type })}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          formData.travelers === type
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-semibold text-gray-900 capitalize">{type}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Detailed Traveler Breakdown */}
                {(formData.travelers === 'family' || formData.travelers === 'friends' || formData.travelers === 'couple') && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 space-y-4">
                    <div className="flex items-center space-x-2 text-blue-700 mb-4">
                      <Users className="h-5 w-5" />
                      <h3 className="font-semibold">Traveler Details (for accurate pricing)</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="label text-sm">Adults (18+) *</label>
                        <input
                          type="number"
                          min="1"
                          max="20"
                          className="input-field"
                          placeholder="2"
                          value={formData.traveler_details?.adults || (formData.travelers === 'couple' ? 2 : 2)}
                          onChange={(e) => setFormData({ 
                            ...formData, 
                            traveler_details: {
                              ...formData.traveler_details,
                              adults: e.target.value === '' ? '' : (parseInt(e.target.value) || 1)
                            }
                          })}
                          onBlur={(e) => setFormData({ 
                            ...formData, 
                            traveler_details: {
                              ...formData.traveler_details,
                              adults: parseInt(e.target.value) || 2
                            }
                          })}
                        />
                      </div>

                      <div>
                        <label className="label text-sm">Children (2-17)</label>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          className="input-field"
                          placeholder="0"
                          value={formData.traveler_details?.children || 0}
                          onChange={(e) => {
                            const value = e.target.value;
                            const children = value === '' ? 0 : (parseInt(value) || 0);
                            setFormData({ 
                              ...formData, 
                              traveler_details: {
                                ...formData.traveler_details,
                                adults: formData.traveler_details?.adults || 2,
                                children: value === '' ? '' : children,
                                child_ages: children > 0 ? Array(children).fill(0).map((_, i) => formData.traveler_details?.child_ages?.[i] || 10) : []
                              }
                            });
                          }}
                          onBlur={(e) => {
                            const children = parseInt(e.target.value) || 0;
                            setFormData({ 
                              ...formData, 
                              traveler_details: {
                                ...formData.traveler_details,
                                adults: formData.traveler_details?.adults || 2,
                                children,
                                child_ages: children > 0 ? Array(children).fill(0).map((_, i) => formData.traveler_details?.child_ages?.[i] || 10) : []
                              }
                            });
                          }}
                        />
                      </div>
                    </div>

                    {(formData.traveler_details?.children || 0) > 0 && (
                      <div>
                        <label className="label text-sm">Children's Ages (for pricing accuracy)</label>
                        <div className="grid grid-cols-3 gap-2">
                          {Array.from({ length: formData.traveler_details?.children || 0 }).map((_, index) => (
                            <input
                              key={index}
                              type="number"
                              min="2"
                              max="17"
                              className="input-field text-sm"
                              placeholder={`Child ${index + 1} age`}
                              value={formData.traveler_details?.child_ages?.[index] || ''}
                              onChange={(e) => {
                                const ages = [...(formData.traveler_details?.child_ages || [])];
                                ages[index] = parseInt(e.target.value) || 0;
                                setFormData({ 
                                  ...formData, 
                                  traveler_details: {
                                    ...formData.traveler_details,
                                    adults: formData.traveler_details?.adults || 2,
                                    children: formData.traveler_details?.children || 0,
                                    child_ages: ages
                                  }
                                });
                              }}
                            />
                          ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Children under 12 often get discounts</p>
                      </div>
                    )}

                    <div>
                      <label className="label text-sm">Infants (under 2)</label>
                      <input
                        type="number"
                        min="0"
                        max="4"
                        className="input-field"
                        placeholder="0"
                        value={formData.traveler_details?.infants || 0}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          traveler_details: {
                            ...formData.traveler_details,
                            adults: formData.traveler_details?.adults || 2,
                            infants: parseInt(e.target.value) || 0
                          }
                        })}
                      />
                      <p className="text-xs text-gray-500 mt-1">Infants usually travel on lap with reduced fees</p>
                    </div>

                    <div className="bg-white rounded p-3 text-sm">
                      <p className="font-semibold text-gray-700">Total Travelers: {
                        (formData.traveler_details?.adults || 2) + 
                        (formData.traveler_details?.children || 0) + 
                        (formData.traveler_details?.infants || 0)
                      } people</p>
                    </div>
                  </div>
                )}

                <div>
                  <label className="label">Travel Style *</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['relaxed', 'balanced', 'fast-paced'] as const).map((style) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setFormData({ ...formData, travel_style: style })}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          formData.travel_style === style
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-center">
                          <div className="font-semibold text-gray-900 capitalize">{style.replace('-', ' ')}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Interests */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <Sparkles className="h-12 w-12 text-primary-500 mx-auto mb-3" />
                  <h2 className="text-2xl font-bold text-gray-900">What interests you?</h2>
                  <p className="text-gray-600 mt-2">Select all that apply</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {INTERESTS.map((interest) => (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => handleInterestToggle(interest)}
                      className={`p-3 rounded-lg border-2 transition-all text-sm ${
                        formData.interests.includes(interest)
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      {formData.interests.includes(interest) && (
                        <CheckCircle className="h-4 w-4 inline mr-1" />
                      )}
                      {interest}
                    </button>
                  ))}
                </div>

                <p className="text-sm text-gray-500 text-center">
                  Selected: {formData.interests.length} interest{formData.interests.length !== 1 ? 's' : ''}
                </p>
              </div>
            )}

            {/* Step 5: Transport */}
            {step === 5 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <Plane className="h-12 w-12 text-primary-500 mx-auto mb-3" />
                  <h2 className="text-2xl font-bold text-gray-900">How will you get around?</h2>
                  <p className="text-gray-600 mt-2">Select your preferred transport</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {TRANSPORT_TYPES.map((transport) => (
                    <button
                      key={transport}
                      type="button"
                      onClick={() => handleTransportToggle(transport)}
                      className={`p-3 rounded-lg border-2 transition-all text-sm ${
                        formData.transport_types.includes(transport)
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      {formData.transport_types.includes(transport) && (
                        <CheckCircle className="h-4 w-4 inline mr-1" />
                      )}
                      {transport}
                    </button>
                  ))}
                </div>

                <p className="text-sm text-gray-500 text-center">
                  Selected: {formData.transport_types.length} type{formData.transport_types.length !== 1 ? 's' : ''}
                </p>
              </div>
            )}

            {/* Step 6: Review & Submit */}
            {step === 6 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <Globe className="h-12 w-12 text-primary-500 mx-auto mb-3" />
                  <h2 className="text-2xl font-bold text-gray-900">Review your trip</h2>
                  <p className="text-gray-600 mt-2">Everything looks good?</p>
                </div>

                <div className="space-y-4 bg-gray-50 p-6 rounded-lg">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Destination:</span>
                    <span className="font-semibold text-gray-900">{formData.destination}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Origin:</span>
                    <span className="font-semibold text-gray-900">{formData.origin}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Dates:</span>
                    <span className="font-semibold text-gray-900">{formData.start_date} ({formData.duration} days)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Budget:</span>
                    <span className="font-semibold text-gray-900 capitalize">{formData.budget_level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Travelers:</span>
                    <span className="font-semibold text-gray-900 capitalize">{formData.travelers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Style:</span>
                    <span className="font-semibold text-gray-900 capitalize">{formData.travel_style}</span>
                  </div>
                  <div className="border-t pt-4">
                    <span className="text-gray-600 block mb-2">Interests:</span>
                    <div className="flex flex-wrap gap-2">
                      {formData.interests.map((interest) => (
                        <span key={interest} className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm">
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="label">Accessibility Requirements (Optional)</label>
                  <textarea
                    className="input-field"
                    rows={3}
                    placeholder="Any special accessibility needs or requirements..."
                    value={formData.accessibility}
                    onChange={(e) => setFormData({ ...formData, accessibility: e.target.value })}
                  />
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t">
              {step > 1 && (
                <button
                  onClick={handleBack}
                  disabled={isGenerating}
                  className="flex items-center space-x-2 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  <ArrowLeft className="h-5 w-5" />
                  <span>Back</span>
                </button>
              )}

              <div className={step === 1 ? 'ml-auto' : ''}>
                {step < 6 ? (
                  <button
                    onClick={handleNext}
                    className="btn-primary flex items-center space-x-2"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={isGenerating}
                    className="btn-primary flex items-center space-x-2"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Generating... (10-30s)</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5" />
                        <span>Generate My Trip</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Beautiful Loading Modal with Countdown */}
      {isGenerating && (
        <div className="fixed inset-0 bg-gradient-to-br from-blue-600/95 via-purple-600/95 to-pink-600/95 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="max-w-lg w-full bg-white rounded-3xl shadow-2xl p-8 text-center overflow-hidden">
            
            {/* Continuous Plane Animation - Moving across screen */}
            <div className="relative h-32 mb-6 overflow-hidden">
              <style jsx>{`
                @keyframes fly {
                  0% {
                    transform: translateX(-150%) translateY(20px) rotate(45deg);
                  }
                  100% {
                    transform: translateX(250%) translateY(-20px) rotate(45deg);
                  }
                }
                .plane-animation {
                  animation: fly 3s ease-in-out infinite;
                }
              `}</style>
              
              <div className="plane-animation absolute top-1/2 left-0">
                <Plane className="h-20 w-20 text-gradient bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" style={{
                  filter: 'drop-shadow(0 0 20px rgba(147, 51, 234, 0.5))'
                }} />
              </div>
              
              {/* Colorful trail effect */}
              <div className="absolute inset-0 flex items-center justify-center opacity-30">
                <div className="h-1 w-full bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-pulse"></div>
              </div>
            </div>

            {/* Loading Text */}
            <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
              ✈️ Creating Your Perfect Journey
            </h2>
            <p className="text-gray-600 mb-6">
              Our AI is crafting a personalized itinerary just for you...
            </p>

            {/* Countdown Timer or "Still Working" Message */}
            <div className="mb-6">
              {countdown > 0 ? (
                <div className="inline-flex items-center justify-center space-x-3 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white rounded-full px-8 py-4 shadow-lg animate-pulse">
                  <div className="text-4xl font-bold tabular-nums">
                    {countdown}
                  </div>
                  <div className="text-left">
                    <div className="text-sm opacity-90">seconds</div>
                    <div className="text-xs opacity-75">estimated</div>
                  </div>
                </div>
              ) : (
                <div className="inline-flex items-center justify-center space-x-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full px-8 py-4 shadow-lg animate-pulse">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <div className="text-left">
                    <div className="text-sm font-semibold">Still Working...</div>
                    <div className="text-xs opacity-90">Creating something amazing!</div>
                  </div>
                </div>
              )}
            </div>

            {/* Progress Stages with Dynamic Messages */}
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center justify-center space-x-2">
                {countdown > 45 ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                    <span className="font-medium">🔍 Analyzing your preferences...</span>
                  </>
                ) : countdown > 30 ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-purple-500" />
                    <span className="font-medium">✈️ Finding best flights & hotels...</span>
                  </>
                ) : countdown > 15 ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-pink-500" />
                    <span className="font-medium">🎯 Planning daily activities...</span>
                  </>
                ) : countdown > 0 ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-green-500" />
                    <span className="font-medium">✨ Finalizing your itinerary...</span>
                  </>
                ) : (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
                    <span className="font-medium">⚡ Adding final touches...</span>
                  </>
                )}
              </div>
            </div>

            {/* Fun Rotating Facts */}
            <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-purple-100">
              <p className="text-xs text-purple-700 font-medium">
                {countdown > 40 ? (
                  "💡 Did you know? Our AI analyzes thousands of travel patterns to create your perfect trip!"
                ) : countdown > 20 ? (
                  "🌍 We're checking real-time prices and availability for you!"
                ) : countdown > 0 ? (
                  "🎨 Personalizing every detail based on your preferences!"
                ) : (
                  "⏳ Complex trips take time - we're ensuring everything is perfect!"
                )}
              </p>
            </div>

            {/* Colorful Loading Dots Animation */}
            <div className="flex justify-center space-x-2 mt-6">
              <div className="h-3 w-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="h-3 w-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="h-3 w-3 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
