'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plane, Plus, MapPin, Calendar, Users, DollarSign, Loader2, LogOut, Trash2 } from 'lucide-react';
import { useAuthStore } from '@/lib/store/auth';
import { Trip } from '@/lib/types';
import { formatDate } from '@/lib/utils/helpers';

export default function DashboardPage() {
  const router = useRouter();
  const { user, setUser, logout } = useAuthStore();
  const [trips, setTrips] = useState<Partial<Trip>[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      if (!response.ok) {
        router.push('/login');
        return;
      }
      const data = await response.json();
      setUser(data.data.user);
      loadTrips();
    } catch (err) {
      router.push('/login');
    }
  };

  const loadTrips = async () => {
    try {
      const response = await fetch('/api/trips');
      const data = await response.json();
      
      if (data.success) {
        setTrips(data.data.trips);
      }
    } catch (err: any) {
      setError('Failed to load trips');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      logout();
      router.push('/');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleDeleteTrip = async (tripId: string) => {
    if (!confirm('Are you sure you want to delete this trip?')) return;

    try {
      const response = await fetch(`/api/trips/${tripId}`, { method: 'DELETE' });
      if (response.ok) {
        setTrips(trips.filter(t => t.id !== tripId));
      }
    } catch (err) {
      alert('Failed to delete trip');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <Link href="/dashboard" className="flex items-center space-x-2">
              <Plane className="h-8 w-8 text-primary-500" />
              <span className="text-2xl font-bold text-gray-900">WanderAI</span>
            </Link>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">Hi, {user?.name}!</span>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="page-container">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Trips</h1>
            <p className="text-gray-600">Plan, manage, and share your travel itineraries</p>
          </div>
          <Link href="/planner" className="btn-primary flex items-center space-x-2">
            <Plus className="h-5 w-5" />
            <span>Plan New Trip</span>
          </Link>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Trips Grid */}
        {trips.length === 0 ? (
          <div className="text-center py-16">
            <MapPin className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No trips yet</h3>
            <p className="text-gray-600 mb-6">Start planning your first adventure with AI</p>
            <Link href="/planner" className="btn-primary inline-flex items-center space-x-2">
              <Plus className="h-5 w-5" />
              <span>Plan Your First Trip</span>
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => (
              <div key={trip.id} className="card hover:shadow-xl transition-shadow">
                <div className="mb-4">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{trip.trip_name}</h3>
                  <div className="flex items-center space-x-2 text-gray-600 text-sm">
                    <MapPin className="h-4 w-4" />
                    <span>{trip.destination}</span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center space-x-2 text-gray-600 text-sm">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(trip.start_date || '')} • {trip.duration} days</span>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-600 text-sm">
                    <Users className="h-4 w-4" />
                    <span className="capitalize">{trip.travelers}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-600 text-sm">
                    <DollarSign className="h-4 w-4" />
                    <span className="capitalize">{trip.budget_level}</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Link 
                    href={`/trip/${trip.id}`}
                    className="flex-1 bg-primary-500 hover:bg-primary-600 text-white text-center py-2 px-4 rounded-lg transition-colors text-sm font-medium"
                  >
                    View Details
                  </Link>
                  <button
                    onClick={() => handleDeleteTrip(trip.id!)}
                    className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg transition-colors"
                    title="Delete trip"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
