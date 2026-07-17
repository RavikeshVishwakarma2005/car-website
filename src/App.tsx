import React, { useState, useEffect } from 'react';
import {
  Search, Filter, Clock, Calendar, MapPin, User as UserIcon, Mail, Lock, Edit,
  Sparkles, CheckCircle, TrendingUp, Compass, DollarSign, Award, ShieldCheck,
  ChevronRight, Copy, Check, Plus, Trash2, Heart, Scale, AlertCircle, Eye, Star
} from 'lucide-react';
import { Car, User, Booking, ContactMessage } from './types';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CarCard from './components/CarCard';
import CompareModal from './components/CompareModal';
import Chatbot from './components/Chatbot';
import EMICalculator from './components/EMICalculator';
import ReviewSection from './components/ReviewSection';

export default function App() {
  // Session & Tabs state
  const [token, setToken] = useState<string | null>(localStorage.getItem('carhub_token'));
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('home'); // home, cars, testdrive, contact, dashboard, admin, car-details, ai-concierge
  const [activeCarId, setActiveCarId] = useState<string | null>(null);

  // Cars data & filters
  const [cars, setCars] = useState<Car[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedTrans, setSelectedTrans] = useState('All');
  const [selectedSeats, setSelectedSeats] = useState('All');
  const [maxPrice, setMaxPrice] = useState(200000);
  const [sortBy, setSortBy] = useState('price_desc');
  const [carsLoading, setCarsLoading] = useState(false);

  // Compare Tool state
  const [compareList, setCompareList] = useState<Car[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  // User Wishlist Ids
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  // Detailed view car state
  const [detailedCar, setDetailedCar] = useState<Car | null>(null);
  const [detailActiveImage, setDetailActiveImage] = useState('');
  const [copiedShare, setCopiedShare] = useState(false);

  // User Dashboard State
  const [userBookings, setUserBookings] = useState<Booking[]>([]);
  const [userWishlist, setUserWishlist] = useState<Car[]>([]);
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePassword, setProfilePassword] = useState('');
  const [profileMessage, setProfileMessage] = useState('');

  // Admin Dashboard State
  const [adminBookings, setAdminBookings] = useState<Booking[]>([]);
  const [adminContacts, setAdminContacts] = useState<ContactMessage[]>([]);
  const [adminUsers, setAdminUsers] = useState<User[]>([]);
  const [adminSuccessMsg, setAdminSuccessMsg] = useState('');
  // Admin Add Car Form
  const [addBrand, setAddBrand] = useState('');
  const [addName, setAddName] = useState('');
  const [addPrice, setAddPrice] = useState('');
  const [addImage, setAddImage] = useState('');
  const [addType, setAddType] = useState('EV');
  const [addTrans, setAddTrans] = useState('Automatic');
  const [addEngine, setAddEngine] = useState('');
  const [addHP, setAddHP] = useState('');
  const [addRange, setAddRange] = useState('');
  const [addAccel, setAddAccel] = useState('');
  const [addTopSpeed, setAddTopSpeed] = useState('');
  const [addSeats, setAddSeats] = useState('5');
  const [addFeatures, setAddFeatures] = useState('');

  // Forms state
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  // Test Drive booking form state
  const [bookingCarId, setBookingCarId] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('10:00 AM - 11:00 AM');
  const [bookingCity, setBookingCity] = useState('San Francisco');
  const [bookingDealer, setBookingDealer] = useState('CarHub Downtown Center');
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [bookingError, setBookingError] = useState('');

  // General Contact Form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSuccess, setContactSuccess] = useState('');

  // AI Recommendation State (AI concierge tool)
  const [aiBudget, setAiBudget] = useState('100000');
  const [aiFuel, setAiFuel] = useState('EV');
  const [aiLifestyle, setAiLifestyle] = useState('Track Performance & Styling');
  const [aiExtra, setAiExtra] = useState('');
  const [aiResult, setAiResult] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Authenticate Current Session
  useEffect(() => {
    if (token) {
      fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then((res) => {
          if (res.ok) return res.json();
          throw new Error('Session expired');
        })
        .then((data) => {
          setUser(data.user);
          setProfileName(data.user.name);
          setProfileEmail(data.user.email);
          fetchUserWishlist();
        })
        .catch(() => {
          handleLogout();
        });
    }
  }, [token]);

  // Fetch cars when filters or query changes
  useEffect(() => {
    fetchCars();
  }, [selectedBrand, selectedType, selectedTrans, selectedSeats, maxPrice, sortBy]);

  const fetchCars = async (searchStr = searchQuery) => {
    setCarsLoading(true);
    try {
      const params = new URLSearchParams({
        brand: selectedBrand,
        type: selectedType,
        transmission: selectedTrans,
        seats: selectedSeats,
        maxPrice: maxPrice.toString(),
        sort: sortBy,
        search: searchStr
      });
      const res = await fetch(`/api/cars?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCars(data);
      }
    } catch (err) {
      console.error('Failed to load showroom inventory', err);
    } finally {
      setCarsLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCars(searchQuery);
  };

  const fetchUserWishlist = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/wishlist', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUserWishlist(data);
        setWishlistIds(data.map((c: Car) => c.id));
      }
    } catch (err) {
      console.error('Error fetching client favorites', err);
    }
  };

  const handleToggleWishlist = async (carId: string) => {
    if (!token) {
      setActiveTab('login');
      return;
    }
    try {
      const res = await fetch('/api/wishlist/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ carId })
      });
      if (res.ok) {
        fetchUserWishlist();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCompare = (car: Car) => {
    const exists = compareList.find((c) => c.id === car.id);
    if (exists) {
      setCompareList((prev) => prev.filter((c) => c.id !== car.id));
    } else {
      if (compareList.length >= 3) {
        alert('You can compare a maximum of 3 vehicles side-by-side.');
        return;
      }
      setCompareList((prev) => [...prev, car]);
      setCompareOpen(true);
    }
  };

  // View specific Car Details
  const handleViewDetails = async (carId: string) => {
    try {
      const res = await fetch(`/api/cars/${carId}`);
      if (res.ok) {
        const data = await res.json();
        setDetailedCar(data);
        setDetailActiveImage(data.image);
        setActiveCarId(carId);
        setActiveTab('car-details');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Login handler
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('carhub_token', data.token);
        setToken(data.token);
        setUser(data.user);
        setProfileName(data.user.name);
        setProfileEmail(data.user.email);
        setLoginEmail('');
        setLoginPassword('');
        setActiveTab('home');
      } else {
        throw new Error(data.error || 'Login failed');
      }
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Signup handler
  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: signupName, email: signupEmail, password: signupPassword })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('carhub_token', data.token);
        setToken(data.token);
        setUser(data.user);
        setProfileName(data.user.name);
        setProfileEmail(data.user.email);
        setSignupName('');
        setSignupEmail('');
        setSignupPassword('');
        setActiveTab('home');
      } else {
        throw new Error(data.error || 'Account creation failed');
      }
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('carhub_token');
    setToken(null);
    setUser(null);
    setWishlistIds([]);
    setUserWishlist([]);
    setUserBookings([]);
    setActiveTab('home');
  };

  // Test Drive booking form submission
  const handleBookTestDrive = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingSuccess('');
    setBookingError('');

    if (!token) {
      setBookingError('Authentication required. Please log in first.');
      return;
    }

    if (!bookingCarId) {
      setBookingError('Please select a vehicle model for your test drive.');
      return;
    }

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          carId: bookingCarId,
          date: bookingDate,
          timeSlot: bookingTime,
          city: bookingCity,
          dealer: bookingDealer
        })
      });

      const data = await res.json();
      if (res.ok) {
        setBookingSuccess('Luxury test drive scheduled! Check your Dashboard for confirmation details.');
        setBookingCarId('');
        setBookingDate('');
      } else {
        throw new Error(data.error || 'Failed scheduling booking.');
      }
    } catch (err: any) {
      setBookingError(err.message);
    }
  };

  // Contact form submission
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactSuccess('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: contactName, email: contactEmail, message: contactMsg })
      });
      if (res.ok) {
        setContactSuccess('Your concierge inquiry has been transmitted. An elite specialist will contact you.');
        setContactName('');
        setContactEmail('');
        setContactMsg('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch stats / user details for Dashboard
  useEffect(() => {
    if (activeTab === 'dashboard' && token) {
      fetch('/api/bookings', { headers: { 'Authorization': `Bearer ${token}` } })
        .then((res) => res.json())
        .then((data) => setUserBookings(data));
      fetchUserWishlist();
    }

    if (activeTab === 'admin' && token && user?.role === 'admin') {
      fetch('/api/bookings', { headers: { 'Authorization': `Bearer ${token}` } })
        .then((res) => res.json())
        .then((data) => setAdminBookings(data));
      fetch('/api/contact', { headers: { 'Authorization': `Bearer ${token}` } })
        .then((res) => res.json())
        .then((data) => setAdminContacts(data));
      fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` } })
        .then((res) => res.json())
        .then((data) => setAdminUsers(data));
    }
  }, [activeTab, token, user]);

  // Update client profile details
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage('');
    try {
      const res = await fetch('/api/auth/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: profileName,
          email: profileEmail,
          password: profilePassword || undefined
        })
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setProfilePassword('');
        setProfileMessage('Account credentials refreshed successfully!');
      } else {
        throw new Error(data.error || 'Update failed');
      }
    } catch (err: any) {
      setProfileMessage('Error: ' + err.message);
    }
  };

  // Admin status update
  const handleAdminUpdateStatus = async (bookingId: string, status: string) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setAdminBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: status as any } : b))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin Add Car submission
  const handleAdminAddCar = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminSuccessMsg('');
    try {
      const res = await fetch('/api/cars', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          brand: addBrand,
          name: addName,
          price: addPrice,
          image: addImage,
          type: addType,
          transmission: addTrans,
          specs: {
            engine: addEngine,
            horsepower: addHP,
            range_or_mileage: addRange,
            acceleration: addAccel,
            topSpeed: addTopSpeed,
            seats: addSeats
          },
          features: addFeatures ? addFeatures.split(',').map((f) => f.trim()) : undefined
        })
      });
      const data = await res.json();
      if (res.ok) {
        setAdminSuccessMsg(`Successfully listed vehicle: ${data.car.brand} ${data.car.name}`);
        // Reset form
        setAddBrand('');
        setAddName('');
        setAddPrice('');
        setAddImage('');
        setAddEngine('');
        setAddHP('');
        setAddRange('');
        setAddAccel('');
        setAddTopSpeed('');
        setAddFeatures('');
        fetchCars();
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      alert('Error creating listing: ' + err.message);
    }
  };

  // Admin Delete Car
  const handleAdminDeleteCar = async (carId: string) => {
    if (!confirm('Are you absolutely sure you want to retire this model from listings?')) return;
    try {
      const res = await fetch(`/api/cars/${carId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchCars();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // AI Recommendation form submission
  const handleAiConciergeRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferences: aiExtra,
          budget: aiBudget,
          fuelPreference: aiFuel,
          lifestyle: aiLifestyle
        })
      });
      const data = await res.json();
      if (res.ok) {
        setAiResult(data);
      } else {
        throw new Error(data.error || 'AI calculation limit exceeded');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <div className="bg-zinc-950 text-white min-h-screen flex flex-col font-sans selection:bg-amber-400 selection:text-black">
      
      {/* Sticky Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
        openCompareModal={() => setCompareOpen(true)}
      />

      {/* Main Page Layout Wrapper */}
      <main className="flex-grow">
        
        {/* ==================== HOME PAGE ==================== */}
        {activeTab === 'home' && (
          <div className="space-y-24 pb-20 select-none animate-in fade-in duration-300">
            
            {/* Elegant Hero Slider Banner */}
            <div className="relative h-[85vh] bg-zinc-950 overflow-hidden flex items-center">
              
              {/* Luxury Background Image Accent */}
              <div className="absolute inset-0 z-0">
                <img
                  src="https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=1800"
                  alt="Premium Luxury Car"
                  className="w-full h-full object-cover opacity-35"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-transparent to-transparent" />
              </div>

              {/* Hero Copy */}
              <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <div className="max-w-2xl space-y-6">
                  
                  {/* Badge */}
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/20 text-xs font-semibold text-amber-400">
                    <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                    <span>Exclusive Electric & High-Performance Showroom</span>
                  </div>

                  <h1 className="font-display font-extrabold text-5xl sm:text-6xl tracking-tight leading-[1.1] text-white">
                    Experience the <br />
                    <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-amber-200 bg-clip-text text-transparent">
                      Pinnacle of Drive
                    </span>
                  </h1>
                  
                  <p className="text-zinc-400 text-sm sm:text-base leading-relaxed max-w-lg">
                    Welcome to CarHub. We curate elite automotive engineering models tailored for collectors, motorsport lovers, and eco-conscious visionaries.
                  </p>

                  <div className="flex flex-wrap gap-4 pt-4">
                    <button
                      onClick={() => setActiveTab('cars')}
                      className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold hover:from-amber-300 hover:to-amber-400 transition-all duration-300 shadow-lg shadow-amber-400/10 flex items-center gap-2 cursor-pointer"
                    >
                      <span>Explore Showroom</span>
                      <ChevronRight className="h-4.5 w-4.5 stroke-[2.5]" />
                    </button>
                    <button
                      onClick={() => setActiveTab('ai-concierge')}
                      className="px-6 py-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white font-semibold transition-all duration-300 flex items-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="h-4.5 w-4.5 text-amber-400" />
                      <span>AI Recommendation</span>
                    </button>
                  </div>

                </div>
              </div>

              {/* Ambient stats grid along bottom of hero */}
              <div className="absolute bottom-10 left-0 w-full hidden lg:block z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-4 gap-8 border-t border-zinc-800/60 pt-6 text-xs text-zinc-500 uppercase tracking-widest">
                    <div>
                      <p className="font-display font-bold text-lg text-white font-mono">1,020 hp</p>
                      <p className="mt-1">Plaid Peak Power</p>
                    </div>
                    <div>
                      <p className="font-display font-bold text-lg text-white font-mono">1.99s</p>
                      <p className="mt-1">0-60 mph Record</p>
                    </div>
                    <div>
                      <p className="font-display font-bold text-lg text-white font-mono">800V</p>
                      <p className="mt-1">Charging Architecture</p>
                    </div>
                    <div>
                      <p className="font-display font-bold text-lg text-white font-mono">0.208 Cd</p>
                      <p className="mt-1">Aerodynamic drag</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Popular Brands Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center space-y-3 mb-12">
                <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">World-Class Engineering</span>
                <h2 className="font-display font-extrabold text-3xl text-white">Our Signature Luxury Partners</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { name: 'Porsche', slogan: 'There is no substitute' },
                  { name: 'Tesla', slogan: 'Accelerating sustainable transition' },
                  { name: 'Audi', slogan: 'Vorsprung durch Technik' },
                  { name: 'BMW', slogan: 'The ultimate driving machine' }
                ].map((br) => (
                  <div
                    key={br.name}
                    onClick={() => {
                      setSelectedBrand(br.name);
                      setActiveTab('cars');
                    }}
                    className="p-6 rounded-2xl bg-zinc-950 border border-zinc-900 text-center hover:border-amber-400/55 transition-all cursor-pointer group hover:bg-zinc-900/40"
                  >
                    <h3 className="font-display font-bold text-xl text-white group-hover:text-amber-400 transition-colors">{br.name}</h3>
                    <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-wide font-sans">{br.slogan}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Featured Showcase Vehicles */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div className="space-y-2">
                  <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">Featured Selections</span>
                  <h2 className="font-display font-extrabold text-3xl text-white">Showroom Top Performers</h2>
                </div>
                <button
                  onClick={() => {
                    setSelectedBrand('All');
                    setSelectedType('All');
                    setSelectedTrans('All');
                    fetchCars('');
                    setActiveTab('cars');
                  }}
                  className="text-sm font-semibold text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>View All Active Inventory</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {carsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-96 rounded-2xl bg-zinc-900/60 border border-zinc-800 animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {cars.slice(0, 3).map((car) => (
                    <CarCard
                      key={car.id}
                      car={car}
                      onViewDetails={handleViewDetails}
                      isWishlisted={wishlistIds.includes(car.id)}
                      onToggleWishlist={handleToggleWishlist}
                      onAddToCompare={handleAddToCompare}
                      isInCompare={!!compareList.find((c) => c.id === car.id)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Why CarHub (Premium values) Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="rounded-3xl bg-zinc-900/20 border border-zinc-900 p-8 sm:p-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  <div className="space-y-4 lg:pr-6 border-b lg:border-b-0 lg:border-r border-zinc-850 pb-8 lg:pb-0">
                    <div className="p-3 w-fit rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/20">
                      <Award className="h-6 w-6" />
                    </div>
                    <h3 className="font-display font-bold text-xl text-white">Elite Auto Curation</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Every vehicle in our collection goes through an intensive multi-point track, battery-pack integrity, and cosmetic inspection by our master racing mechanics.
                    </p>
                  </div>

                  <div className="space-y-4 lg:px-4 border-b lg:border-b-0 lg:border-r border-zinc-850 pb-8 lg:pb-0">
                    <div className="p-3 w-fit rounded-xl bg-emerald-400/10 text-emerald-400 border border-emerald-400/20">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <h3 className="font-display font-bold text-xl text-white">Certified Protection</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      All EV and hybrid cars receive our exclusive 5-Year CarHub DriveBattery warranty package. Rest easy with 24/7 technical roadside support.
                    </p>
                  </div>

                  <div className="space-y-4 lg:pl-6">
                    <div className="p-3 w-fit rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/20">
                      <Compass className="h-6 w-6" />
                    </div>
                    <h3 className="font-display font-bold text-xl text-white">Bespoke Concierge Delivery</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Receive your hypercar or luxury cruiser directly in your driveway via our enclosed signature glass transport trailer with private launch orientation.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Exclusive Offers Slider / CTA Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="relative rounded-3xl bg-zinc-900 overflow-hidden py-16 px-6 sm:px-12 text-center lg:text-left flex flex-col lg:flex-row items-center justify-between gap-8 border border-zinc-850 shadow-2xl">
                
                <div className="absolute inset-0 z-0 opacity-10">
                  <div className="absolute -top-12 -left-12 w-64 h-64 rounded-full bg-amber-400 blur-3xl" />
                  <div className="absolute -bottom-12 -right-12 w-64 h-64 rounded-full bg-amber-400 blur-3xl" />
                </div>

                <div className="space-y-4 relative z-10 max-w-xl">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">Special Showroom Event</span>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl text-white leading-tight">
                    Premium financing at 1.99% APR is currently active
                  </h2>
                  <p className="text-zinc-400 text-xs sm:text-sm">
                    Schedule an in-person viewing and lock in our limited 1.99% APR promo interest rate on all custom e-tron, Taycan, and Plaid models this month.
                  </p>
                </div>

                <div className="relative z-10 shrink-0">
                  <button
                    onClick={() => setActiveTab('testdrive')}
                    className="px-8 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm transition-all duration-300 shadow-md shadow-amber-400/10 cursor-pointer"
                  >
                    Schedule Private Showing
                  </button>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* ==================== SHOWROOM CARS PAGE ==================== */}
        {activeTab === 'cars' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 select-none animate-in fade-in duration-300">
            
            <div className="space-y-4 mb-10 text-center sm:text-left">
              <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">Premium Catalog</span>
              <h1 className="font-display font-extrabold text-4xl text-white tracking-tight">Active Vehicle Showroom</h1>
              <p className="text-zinc-400 text-xs sm:text-sm max-w-xl">
                Filter and query through our high-performance models. Compare powertrain architectures and custom packages.
              </p>
            </div>

            {/* Filter controls row */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
              
              {/* Sidebar filter controls (Desktop view) */}
              <div className="rounded-2xl bg-zinc-950 border border-zinc-900 p-6 space-y-6">
                
                <div className="flex items-center justify-between pb-4 border-b border-zinc-900">
                  <h3 className="font-display font-semibold text-sm text-white flex items-center gap-2">
                    <Filter className="h-4 w-4 text-amber-400" />
                    Showroom Filters
                  </h3>
                  <button
                    onClick={() => {
                      setSelectedBrand('All');
                      setSelectedType('All');
                      setSelectedTrans('All');
                      setSelectedSeats('All');
                      setMaxPrice(250000);
                      setSortBy('price_desc');
                      setSearchQuery('');
                      fetchCars('');
                    }}
                    className="text-[10px] text-zinc-500 hover:text-amber-400 font-semibold uppercase"
                  >
                    Reset All
                  </button>
                </div>

                {/* Live Search */}
                <form onSubmit={handleSearchSubmit} className="space-y-2">
                  <label className="text-xs text-zinc-400 font-semibold uppercase block">Search Model</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g., Porsche, Plaid..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-850 hover:border-zinc-700 focus:border-amber-400 focus:outline-none rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-zinc-500 transition-colors"
                    />
                    <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-2.5" />
                  </div>
                </form>

                {/* Brands Filter */}
                <div className="space-y-2">
                  <label className="text-xs text-zinc-400 font-semibold uppercase block">Manufacturer</label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 hover:border-zinc-700 focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="All">All Brands</option>
                    <option value="Porsche">Porsche</option>
                    <option value="Tesla">Tesla</option>
                    <option value="Audi">Audi</option>
                    <option value="Mercedes">Mercedes-Benz</option>
                    <option value="BMW">BMW</option>
                    <option value="Land Rover">Range Rover</option>
                  </select>
                </div>

                {/* Powertrain Type */}
                <div className="space-y-2">
                  <label className="text-xs text-zinc-400 font-semibold uppercase block">Powertrain</label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 hover:border-zinc-700 focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="All">All Types</option>
                    <option value="EV">Pure Electric (EV)</option>
                    <option value="Hybrid">Hybrid (PHEV)</option>
                    <option value="Petrol">Petrol Performance</option>
                  </select>
                </div>

                {/* Transmission */}
                <div className="space-y-2">
                  <label className="text-xs text-zinc-400 font-semibold uppercase block">Transmission</label>
                  <select
                    value={selectedTrans}
                    onChange={(e) => setSelectedTrans(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 hover:border-zinc-700 focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="All">All Transmissions</option>
                    <option value="Automatic">Automatic / Direct</option>
                    <option value="Manual">Manual Transmission</option>
                  </select>
                </div>

                {/* Seating Capacity */}
                <div className="space-y-2">
                  <label className="text-xs text-zinc-400 font-semibold uppercase block">Seats</label>
                  <select
                    value={selectedSeats}
                    onChange={(e) => setSelectedSeats(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 hover:border-zinc-700 focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="All">Any Seating</option>
                    <option value="2">2 Persons</option>
                    <option value="4">4 Persons</option>
                    <option value="5">5 Persons</option>
                  </select>
                </div>

                {/* Price Slider Range */}
                <div className="space-y-2.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-zinc-400">Max MSRP Budget</span>
                    <span className="text-amber-400 font-mono">${maxPrice.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min={40000}
                    max={250000}
                    step={5000}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(parseInt(e.target.value, 10))}
                    className="w-full accent-amber-400 bg-zinc-900 rounded-lg h-1.5 appearance-none cursor-pointer"
                  />
                </div>

              </div>

              {/* Cars Showroom Display Grid */}
              <div className="lg:col-span-3 space-y-6">
                
                {/* Search summary and sorting controls */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-zinc-950 border border-zinc-900 text-xs">
                  <p className="text-zinc-400">
                    We found <span className="text-white font-bold">{cars.length}</span> luxury models in active showroom
                  </p>
                  
                  <div className="flex items-center gap-2.5">
                    <span className="text-zinc-500 font-medium font-sans">Sort Showroom:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-lg px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="price_desc">Price: High to Low</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="rating_desc">Top Rated Owners</option>
                    </select>
                  </div>
                </div>

                {carsLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-96 rounded-2xl bg-zinc-900/60 border border-zinc-800 animate-pulse" />
                    ))}
                  </div>
                ) : cars.length === 0 ? (
                  <div className="py-24 text-center space-y-4 rounded-2xl bg-zinc-950 border border-zinc-900">
                    <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-850 flex items-center justify-center mx-auto text-zinc-500">
                      <Filter className="h-8 w-8" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-lg text-zinc-200">No vehicles match filters</p>
                      <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                        Try resetting your maximum MSRP range, or select 'All Brands' to view wider curation options.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
                    {cars.map((car) => (
                      <CarCard
                        key={car.id}
                        car={car}
                        onViewDetails={handleViewDetails}
                        isWishlisted={wishlistIds.includes(car.id)}
                        onToggleWishlist={handleToggleWishlist}
                        onAddToCompare={handleAddToCompare}
                        isInCompare={!!compareList.find((c) => c.id === car.id)}
                      />
                    ))}
                  </div>
                )}

              </div>

            </div>

          </div>
        )}

        {/* ==================== VEHICLE DETAILS PAGE ==================== */}
        {activeTab === 'car-details' && detailedCar && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 select-none animate-in fade-in duration-300">
            
            {/* Back Button and Path navigation */}
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-8 border-b border-zinc-900 pb-4">
              <button
                onClick={() => setActiveTab('cars')}
                className="hover:text-amber-400 font-semibold cursor-pointer flex items-center gap-1.5"
              >
                ← Back to Showroom List
              </button>
              <div className="flex gap-1.5 text-zinc-500">
                <span>Showroom</span>
                <span>/</span>
                <span>{detailedCar.brand}</span>
                <span>/</span>
                <span className="text-zinc-300 font-medium">{detailedCar.name}</span>
              </div>
            </div>

            {/* Layout Split: Image Slider on Left, specs on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start mb-16">
              
              {/* Media showcase (left side) */}
              <div className="space-y-4">
                <div className="h-96 md:h-[480px] rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-900 shadow-xl">
                  <img
                    src={detailActiveImage}
                    alt={detailedCar.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                
                {/* Thumbnails list */}
                {detailedCar.images && detailedCar.images.length > 0 && (
                  <div className="grid grid-cols-3 gap-3">
                    {detailedCar.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setDetailActiveImage(img)}
                        className={`h-24 rounded-2xl overflow-hidden bg-zinc-900 border cursor-pointer transition-all ${
                          detailActiveImage === img
                            ? 'border-amber-400 ring-2 ring-amber-400/20'
                            : 'border-zinc-900 hover:border-zinc-700'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Purchase Details & specs quick sheet (Right side) */}
              <div className="space-y-8">
                
                {/* Identity */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-400">
                      {detailedCar.type}
                    </span>
                    <span className="text-xs text-zinc-500 font-medium uppercase font-mono tracking-widest">
                      Transmission: {detailedCar.transmission}
                    </span>
                  </div>
                  
                  <h1 className="font-display font-black text-4xl sm:text-5xl text-white tracking-tight">
                    {detailedCar.brand} {detailedCar.name}
                  </h1>

                  <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-1.5 text-amber-400">
                      <Star className="h-4.5 w-4.5 fill-amber-400 text-amber-400 stroke-1" />
                      <span className="font-bold text-sm text-zinc-100">{detailedCar.rating}</span>
                      <span className="text-zinc-500">({detailedCar.reviewsCount || 0} customer reviews)</span>
                    </div>
                  </div>
                </div>

                {/* MSRP Showcase */}
                <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-900 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest font-semibold text-zinc-500">MSRP Starting MSRP</span>
                    <p className="font-mono font-extrabold text-3xl text-white mt-1">
                      ${detailedCar.price.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Wishlist Heart */}
                    <button
                      onClick={() => handleToggleWishlist(detailedCar.id)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer ${
                        wishlistIds.includes(detailedCar.id)
                          ? 'bg-amber-400 border-amber-400 text-black'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                      title="Add to Wishlist"
                    >
                      <Heart className="h-5 w-5" fill={wishlistIds.includes(detailedCar.id) ? 'currentColor' : 'none'} />
                    </button>

                    {/* Compare */}
                    <button
                      onClick={() => handleAddToCompare(detailedCar)}
                      className={`px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                        compareList.find((c) => c.id === detailedCar.id)
                          ? 'bg-amber-400/10 border-amber-400/30 text-amber-400'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white'
                      }`}
                    >
                      Compare Spec
                    </button>

                    {/* Share */}
                    <button
                      onClick={copyShareLink}
                      className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white transition-all cursor-pointer"
                      title="Copy Share Link"
                    >
                      {copiedShare ? <Check className="h-5 w-5 text-emerald-400" /> : <Copy className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                {/* Main specifications grid */}
                <div className="space-y-4">
                  <h3 className="font-display font-semibold text-xs uppercase tracking-wider text-zinc-400">Technical Specifications</h3>
                  <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                    <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-900">
                      <span className="text-zinc-500 block">Powertrain</span>
                      <span className="text-zinc-200 font-semibold mt-1 block truncate">{detailedCar.specs.engine}</span>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-900">
                      <span className="text-zinc-500 block">Performance Peak</span>
                      <span className="text-zinc-200 font-semibold mt-1 block">{detailedCar.specs.horsepower} HP Output</span>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-900">
                      <span className="text-zinc-500 block">Est range / Mileage</span>
                      <span className="text-zinc-200 font-semibold mt-1 block">{detailedCar.specs.range_or_mileage}</span>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-900">
                      <span className="text-zinc-500 block">0-60 mph Acceleration</span>
                      <span className="text-zinc-200 font-semibold mt-1 block">{detailedCar.specs.acceleration}</span>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-900">
                      <span className="text-zinc-500 block">Top Speed limit</span>
                      <span className="text-zinc-200 font-semibold mt-1 block">{detailedCar.specs.topSpeed}</span>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-900">
                      <span className="text-zinc-500 block">Seating</span>
                      <span className="text-zinc-200 font-semibold mt-1 block">{detailedCar.specs.seats} Seating Cabin</span>
                    </div>
                  </div>
                </div>

                {/* Action button CTA */}
                <div>
                  <button
                    onClick={() => {
                      setBookingCarId(detailedCar.id);
                      setActiveTab('testdrive');
                    }}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-sm tracking-wide transition-all duration-300 shadow-lg shadow-amber-500/10 hover:shadow-xl hover:from-amber-300 hover:to-amber-400 cursor-pointer text-center block"
                  >
                    Schedule Private Track Test Drive
                  </button>
                </div>

              </div>
            </div>

            {/* Premium Features Checklist panel */}
            <div className="border-t border-zinc-900 py-16">
              <div className="space-y-4 mb-8">
                <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">Standard Features Included</span>
                <h3 className="font-display font-bold text-2xl text-white">Elite Cabin Comforts & Safety</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-sans text-zinc-300">
                {detailedCar.features.map((feat, i) => (
                  <div key={i} className="p-4 rounded-xl bg-zinc-950 border border-zinc-900 flex items-center gap-3">
                    <div className="p-1 rounded bg-amber-400/10 text-amber-400">
                      <Check className="h-4 w-4 stroke-[3]" />
                    </div>
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Split row: EMICalculator vs Reviews */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 border-t border-zinc-900 py-16">
              <div className="space-y-4">
                <h4 className="font-display font-bold text-xl text-white mb-2">Finance Calculator</h4>
                <EMICalculator initialCarPrice={detailedCar.price} />
              </div>
              <div>
                <ReviewSection
                  carId={detailedCar.id}
                  token={token}
                  onRefreshCar={() => handleViewDetails(detailedCar.id)}
                />
              </div>
            </div>

          </div>
        )}

        {/* ==================== TEST DRIVE BOOKING PAGE ==================== */}
        {activeTab === 'testdrive' && (
          <div className="max-w-4xl mx-auto px-4 py-16 select-none animate-in fade-in duration-300">
            
            <div className="text-center space-y-3 mb-12">
              <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">Showroom Experience</span>
              <h1 className="font-display font-extrabold text-4xl text-white">Book Your Private Test Drive</h1>
              <p className="text-zinc-400 text-xs sm:text-sm max-w-md mx-auto">
                Schedule an exclusive 45-minute closed-track session. Select a certified dealership center.
              </p>
            </div>

            <div className="rounded-3xl bg-zinc-950 border border-zinc-900 p-8 sm:p-10 shadow-2xl">
              
              {bookingSuccess && (
                <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex flex-col items-center text-center gap-2">
                  <CheckCircle className="h-10 w-16 text-emerald-400 shrink-0" />
                  <div>
                    <p className="font-bold text-sm">Booking Confirmed</p>
                    <p className="text-xs text-zinc-400 mt-1">{bookingSuccess}</p>
                  </div>
                </div>
              )}

              {bookingError && (
                <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-2 text-xs">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{bookingError}</span>
                </div>
              )}

              <form onSubmit={handleBookTestDrive} className="space-y-6 text-xs">
                
                {/* Car Selector Dropdown */}
                <div className="space-y-2">
                  <label className="text-zinc-400 font-semibold uppercase">Select Vehicle Model</label>
                  <select
                    value={bookingCarId}
                    onChange={(e) => setBookingCarId(e.target.value)}
                    required
                    className="w-full bg-zinc-900 border border-zinc-850 hover:border-zinc-700 focus:border-amber-400 focus:outline-none rounded-xl px-4 py-3 text-white"
                  >
                    <option value="">-- Choose Showroom Vehicle --</option>
                    <option value="tesla-s-plaid">Tesla Model S Plaid ($89,990)</option>
                    <option value="porsche-taycan-s">Porsche Taycan Turbo S ($194,900)</option>
                    <option value="audi-etron-gt">Audi RS e-tron GT ($106,500)</option>
                    <option value="mercedes-eqs">Mercedes-Benz EQS 580 ($125,900)</option>
                    <option value="bmw-i4-m50">BMW i4 M50 ($69,700)</option>
                    <option value="bmw-m8-competition">BMW M8 Competition Coupe ($138,800)</option>
                    <option value="porsche-911-gt3">Porsche 911 GT3 (992) ($182,900)</option>
                    <option value="range-rover-sport">Range Rover Sport Hybrid ($118,700)</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Select Date */}
                  <div className="space-y-2">
                    <label className="text-zinc-400 font-semibold uppercase">Preferred Date</label>
                    <div className="relative">
                      <input
                        type="date"
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        required
                        className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-4 py-3 text-white"
                      />
                    </div>
                  </div>

                  {/* Preferred Time Slot */}
                  <div className="space-y-2">
                    <label className="text-zinc-400 font-semibold uppercase">Preferred Time Slot</label>
                    <select
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      required
                      className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-4 py-3 text-white"
                    >
                      <option value="09:00 AM - 10:00 AM">09:00 AM - 10:00 AM (Morning slots)</option>
                      <option value="11:00 AM - 12:00 PM">11:00 AM - 12:00 PM</option>
                      <option value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM (Afternoon slots)</option>
                      <option value="04:00 PM - 05:00 PM">04:00 PM - 05:00 PM</option>
                    </select>
                  </div>

                  {/* Experience Center City */}
                  <div className="space-y-2">
                    <label className="text-zinc-400 font-semibold uppercase">Experience Center City</label>
                    <select
                      value={bookingCity}
                      onChange={(e) => setBookingCity(e.target.value)}
                      required
                      className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-4 py-3 text-white"
                    >
                      <option value="San Francisco">San Francisco, CA</option>
                      <option value="Los Angeles">Los Angeles, CA</option>
                      <option value="New York">New York, NY</option>
                      <option value="Miami">Miami, FL</option>
                    </select>
                  </div>

                  {/* Showroom Center Dealer */}
                  <div className="space-y-2">
                    <label className="text-zinc-400 font-semibold uppercase">CarHub Dealership Partner</label>
                    <select
                      value={bookingDealer}
                      onChange={(e) => setBookingDealer(e.target.value)}
                      required
                      className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-4 py-3 text-white"
                    >
                      <option value="CarHub Silicon Valley Downtown">CarHub Silicon Valley Downtown</option>
                      <option value="CarHub Beverly Hills Executive Lounge">CarHub Beverly Hills Executive Lounge</option>
                      <option value="CarHub Manhattan Flagship Gallery">CarHub Manhattan Flagship Gallery</option>
                      <option value="CarHub Key Biscayne Marine Showroom">CarHub Key Biscayne Marine Showroom</option>
                    </select>
                  </div>

                </div>

                {/* Submit button */}
                <div className="pt-4 border-t border-zinc-900">
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-bold text-sm shadow-md transition-all cursor-pointer"
                  >
                    Confirm Private Showing
                  </button>
                </div>

              </form>

            </div>

          </div>
        )}

        {/* ==================== CONTACT & ABOUT PAGE ==================== */}
        {activeTab === 'contact' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 select-none animate-in fade-in duration-300 space-y-20">
            
            {/* Split layout: About Us on Left, Contact form on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
              
              {/* About Section */}
              <div className="space-y-8">
                <div className="space-y-3">
                  <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">About Our Heritage</span>
                  <h1 className="font-display font-extrabold text-4xl text-white">CarHub Automotive</h1>
                </div>
                
                <p className="text-zinc-400 text-sm leading-relaxed font-sans">
                  Founded in 2022 on a singular focus: bringing elite electric performance and handpicked heritage hypercars together under one digital showroom. CarHub operates state-of-the-art climate-controlled experience lounges in Silicon Valley, Manhattan, Beverly Hills, and Miami.
                </p>

                <div className="space-y-4 pt-4 border-t border-zinc-900 text-xs">
                  <div className="flex gap-4">
                    <div className="p-2.5 rounded-xl bg-amber-400/10 text-amber-400 h-fit">
                      <Check className="h-4 w-4 stroke-[3]" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Guaranteed Delivery</h4>
                      <p className="text-zinc-500 mt-1">Insured specialized closed container transport for pristine handover.</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="p-2.5 rounded-xl bg-amber-400/10 text-amber-400 h-fit">
                      <Check className="h-4 w-4 stroke-[3]" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Exclusive Custom Options</h4>
                      <p className="text-zinc-500 mt-1">Work alongside certified design specialists to select tailored leather trims and paints.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Form */}
              <div className="rounded-3xl bg-zinc-950 border border-zinc-900 p-8 shadow-2xl">
                <h3 className="font-display font-bold text-lg text-white mb-6">Connect with a Specialist</h3>
                
                {contactSuccess && (
                  <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                    {contactSuccess}
                  </div>
                )}

                <form onSubmit={handleContactSubmit} className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-zinc-400">Your Full Name</label>
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      required
                      placeholder="e.g. Sandeep Vishwakarma"
                      className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-4 py-2.5 text-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-zinc-400">Email Address</label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      required
                      placeholder="e.g. user@carhub.com"
                      className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-4 py-2.5 text-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-zinc-400">Inquiry Message</label>
                    <textarea
                      value={contactMsg}
                      onChange={(e) => setContactMsg(e.target.value)}
                      required
                      rows={4}
                      placeholder="Specify customized wheel options, lease rates, or bespoke custom trims..."
                      className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl p-3.5 text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-semibold transition-all shadow shadow-amber-400/5 cursor-pointer"
                  >
                    Submit Concierge Request
                  </button>
                </form>
              </div>

            </div>

            {/* Google Maps Simulated Grid Component */}
            <div className="space-y-6">
              <h3 className="font-display font-bold text-xl text-white">Experience Centers Locations</h3>
              <div className="rounded-3xl border border-zinc-900 overflow-hidden relative h-[400px]">
                
                {/* Embed modern maps or coordinate interface styling */}
                <div className="absolute inset-0 bg-zinc-900 flex items-center justify-center">
                  <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
                  
                  {/* Premium customized map visualization styling */}
                  <div className="relative z-10 text-center space-y-4 max-w-md p-6">
                    <MapPin className="h-10 w-16 text-amber-400 mx-auto stroke-2 animate-bounce" />
                    <div className="space-y-1">
                      <p className="font-display font-bold text-white text-lg">Silicon Valley Headquarters</p>
                      <p className="text-xs text-zinc-400 font-sans">
                        100 Tesla Parkway, Suite A, Silicon Valley, CA 94025
                      </p>
                    </div>
                    <div className="p-3 bg-zinc-950 border border-zinc-850 rounded-xl text-[11px] text-amber-400 font-mono inline-block">
                      Coordinates: 37.4089° N, 122.1481° W
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* ==================== LOGIN & SIGNUP PAGES ==================== */}
        {(activeTab === 'login' || activeTab === 'signup') && (
          <div className="max-w-md mx-auto px-4 py-20 select-none animate-in fade-in duration-300">
            <div className="rounded-3xl bg-zinc-950 border border-zinc-900 p-8 shadow-2xl space-y-6">
              
              <div className="text-center space-y-1.5">
                <h2 className="font-display font-black text-2xl text-white">
                  {activeTab === 'login' ? 'Welcome Back to CarHub' : 'Create Your Premium Pass'}
                </h2>
                <p className="text-xs text-zinc-400">
                  {activeTab === 'login' ? 'Sign in to access custom models & schedule track events' : 'Join elite drivers and track your customized showroom wishlist'}
                </p>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {activeTab === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-zinc-400 uppercase font-semibold">Email Address</label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="user@carhub.com"
                        className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-white"
                      />
                      <Mail className="h-4.5 w-4.5 text-zinc-500 absolute left-3.5 top-3" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-zinc-400 uppercase font-semibold">Password</label>
                    <div className="relative">
                      <input
                        type="password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-white"
                      />
                      <Lock className="h-4.5 w-4.5 text-zinc-500 absolute left-3.5 top-3" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-bold text-sm shadow cursor-pointer"
                  >
                    {authLoading ? 'Signing In...' : 'Access Dashboard'}
                  </button>

                  <p className="text-center text-zinc-500 text-[11px] pt-2">
                    Don't have a premium key?{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('signup')}
                      className="text-amber-400 hover:underline"
                    >
                      Create Account
                    </button>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleSignupSubmit} className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-zinc-400 uppercase font-semibold">Full Name</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        placeholder="e.g. Sandeep Vishwakarma"
                        className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-white"
                      />
                      <UserIcon className="h-4.5 w-4.5 text-zinc-500 absolute left-3.5 top-3" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-zinc-400 uppercase font-semibold">Email Address</label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="user@carhub.com"
                        className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-white"
                      />
                      <Mail className="h-4.5 w-4.5 text-zinc-500 absolute left-3.5 top-3" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-zinc-400 uppercase font-semibold">Security Password</label>
                    <div className="relative">
                      <input
                        type="password"
                        required
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-white"
                      />
                      <Lock className="h-4.5 w-4.5 text-zinc-500 absolute left-3.5 top-3" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-bold text-sm shadow cursor-pointer"
                  >
                    {authLoading ? 'Registering Account...' : 'Generate Premium Key'}
                  </button>

                  <p className="text-center text-zinc-500 text-[11px] pt-2">
                    Already possess a key?{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('login')}
                      className="text-amber-400 hover:underline"
                    >
                      Sign In
                    </button>
                  </p>
                </form>
              )}

              {/* Secure Credentials notification */}
              <div className="p-3 bg-zinc-900/60 rounded-xl text-[10px] text-zinc-500 text-center flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>All connections encrypted. We do not sell user demographic statistics.</span>
              </div>

            </div>
          </div>
        )}

        {/* ==================== USER DASHBOARD ==================== */}
        {activeTab === 'dashboard' && user && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 select-none animate-in fade-in duration-300 space-y-12">
            
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">Personal Lounge</span>
              <h1 className="font-display font-extrabold text-4xl text-white">Client Control Centre</h1>
              <p className="text-xs text-zinc-400">Manage showroom wishlists, credentials, and test drive bookings</p>
            </div>

            {/* Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* Profile card and editor */}
              <div className="space-y-6">
                
                <div className="rounded-2xl bg-zinc-950 border border-zinc-900 p-6 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-400 text-black font-extrabold text-lg flex items-center justify-center shadow">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-white text-base">{user.name}</h3>
                      <p className="text-[10px] text-zinc-500 font-mono">{user.email}</p>
                    </div>
                  </div>

                  <div className="p-3 bg-zinc-900 rounded-xl text-xs flex justify-between">
                    <span className="text-zinc-500">Privilege Class:</span>
                    <span className="text-amber-400 uppercase font-bold tracking-wider">{user.role} Member</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-zinc-950 border border-zinc-900 p-6">
                  <h4 className="font-display font-semibold text-sm text-zinc-200 mb-4">Edit Credentials</h4>
                  
                  {profileMessage && (
                    <div className="mb-4 p-2.5 rounded-lg bg-zinc-900 text-amber-400 text-xs text-center border border-amber-400/10">
                      {profileMessage}
                    </div>
                  )}

                  <form onSubmit={handleUpdateProfile} className="space-y-3.5 text-xs">
                    <div className="space-y-1">
                      <label className="text-zinc-400">Full Name</label>
                      <input
                        type="text"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-zinc-400">Email Address</label>
                      <input
                        type="email"
                        value={profileEmail}
                        onChange={(e) => setProfileEmail(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-zinc-400">New Password (Leave blank to keep current)</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={profilePassword}
                        onChange={(e) => setProfilePassword(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-850 hover:border-amber-400/50 text-zinc-300 hover:text-white transition-all border border-zinc-800 cursor-pointer"
                    >
                      Update Credentials
                    </button>
                  </form>
                </div>

              </div>

              {/* Bookings & Favorites split (Right side) */}
              <div className="lg:col-span-2 space-y-8">
                
                {/* Bookings log */}
                <div className="rounded-2xl bg-zinc-950 border border-zinc-900 p-6">
                  <h3 className="font-display font-bold text-lg text-white mb-6">Scheduled Track Events</h3>
                  
                  {userBookings.length === 0 ? (
                    <div className="py-12 text-center text-zinc-500 text-xs">
                      No track test drives currently scheduled.{' '}
                      <button onClick={() => setActiveTab('testdrive')} className="text-amber-400 hover:underline font-semibold">
                        Book session now
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {userBookings.map((bk) => (
                        <div key={bk.id} className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <div className="w-20 h-12 rounded-lg overflow-hidden shrink-0 bg-zinc-900 border border-zinc-850">
                              <img src={bk.carImage} alt={bk.carName} className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <h4 className="font-bold text-xs text-white">{bk.carName}</h4>
                              <p className="text-[10px] text-zinc-500 font-mono mt-0.5">{bk.dealer}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:flex sm:items-center gap-4 text-xs">
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-zinc-500 block">Scheduled Time</span>
                              <span className="text-zinc-200 font-semibold">{bk.date} @ {bk.timeSlot.split(' ')[0]}</span>
                            </div>

                            <div>
                              <span className="inline-block px-2.5 py-1 rounded text-[10px] uppercase font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                                {bk.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Wishlist grid */}
                <div className="rounded-2xl bg-zinc-950 border border-zinc-900 p-6">
                  <h3 className="font-display font-bold text-lg text-white mb-6">Your Showroom Wishlist</h3>
                  
                  {userWishlist.length === 0 ? (
                    <div className="py-12 text-center text-zinc-500 text-xs">
                      No vehicles wishlisted. Click the heart icon on any model in showroom.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {userWishlist.map((car) => (
                        <div key={car.id} className="rounded-xl border border-zinc-900 bg-zinc-900/30 overflow-hidden flex flex-col">
                          <div className="h-40 bg-zinc-900">
                            <img src={car.image} alt={car.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="p-4 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-amber-400 font-bold">{car.brand}</span>
                              <h4 className="text-xs font-bold text-white">{car.name}</h4>
                            </div>
                            <button
                              onClick={() => handleViewDetails(car.id)}
                              className="px-3 py-1.5 rounded-lg bg-amber-400 text-black font-semibold text-[10px] cursor-pointer"
                            >
                              Details
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ==================== ADMIN DASHBOARD ==================== */}
        {activeTab === 'admin' && user?.role === 'admin' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 select-none animate-in fade-in duration-300 space-y-12">
            
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-zinc-900 pb-6">
              <div className="space-y-1 text-center sm:text-left">
                <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">Showroom Operations</span>
                <h1 className="font-display font-extrabold text-4xl text-white">Administration Terminal</h1>
                <p className="text-xs text-zinc-400">Manage vehicles catalog, message dispatches, and scheduled bookings</p>
              </div>
            </div>

            {/* Quick stats grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-xs uppercase tracking-wider font-semibold">
              <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-900">
                <span className="text-zinc-500">Active Listings</span>
                <p className="font-display font-bold text-2xl text-white mt-1.5 font-mono">{cars.length}</p>
              </div>
              <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-900">
                <span className="text-zinc-500">Test Drive Bookings</span>
                <p className="font-display font-bold text-2xl text-amber-400 mt-1.5 font-mono">{adminBookings.length}</p>
              </div>
              <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-900">
                <span className="text-zinc-500">Concierge Inquiries</span>
                <p className="font-display font-bold text-2xl text-white mt-1.5 font-mono">{adminContacts.length}</p>
              </div>
              <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-900">
                <span className="text-zinc-500">Registered Users</span>
                <p className="font-display font-bold text-2xl text-white mt-1.5 font-mono">{adminUsers.length}</p>
              </div>
            </div>

            {/* Layout Grid Split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* Add Car Listings form */}
              <div className="rounded-2xl bg-zinc-950 border border-zinc-900 p-6 space-y-6">
                <div className="flex items-center gap-2">
                  <Plus className="h-5 w-5 text-amber-400" />
                  <h3 className="font-display font-bold text-lg text-white">Add New Listing</h3>
                </div>

                {adminSuccessMsg && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                    {adminSuccessMsg}
                  </div>
                )}

                <form onSubmit={handleAdminAddCar} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-zinc-400">Manufacturer</label>
                      <input
                        type="text"
                        required
                        value={addBrand}
                        onChange={(e) => setAddBrand(e.target.value)}
                        placeholder="e.g. Porsche"
                        className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-400">Model Name</label>
                      <input
                        type="text"
                        required
                        value={addName}
                        onChange={(e) => setAddName(e.target.value)}
                        placeholder="e.g. 911 GT3 RS"
                        className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-zinc-400">Base MSRP ($)</label>
                      <input
                        type="number"
                        required
                        value={addPrice}
                        onChange={(e) => setAddPrice(e.target.value)}
                        placeholder="182900"
                        className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-400">Powertrain</label>
                      <select
                        value={addType}
                        onChange={(e) => setAddType(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                      >
                        <option value="EV">Pure Electric (EV)</option>
                        <option value="Hybrid">Hybrid (PHEV)</option>
                        <option value="Petrol">Petrol Performance</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-400">Primary Image URL</label>
                    <input
                      type="url"
                      required
                      value={addImage}
                      onChange={(e) => setAddImage(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                    />
                  </div>

                  <div className="border-t border-zinc-900 pt-3 space-y-3">
                    <p className="font-semibold text-zinc-300">Technical Specifications</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] text-zinc-500">Engine / Motor Layout</label>
                        <input
                          type="text"
                          value={addEngine}
                          onChange={(e) => setAddEngine(e.target.value)}
                          placeholder="Naturally Aspirated"
                          className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-2 py-1.5 text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-zinc-500">Power (HP)</label>
                        <input
                          type="number"
                          value={addHP}
                          onChange={(e) => setAddHP(e.target.value)}
                          placeholder="502"
                          className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-2 py-1.5 text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-zinc-500">Est Range / Mileage</label>
                        <input
                          type="text"
                          value={addRange}
                          onChange={(e) => setAddRange(e.target.value)}
                          placeholder="18 mpg combined"
                          className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-2 py-1.5 text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-zinc-500">0 - 60 mph accel</label>
                        <input
                          type="text"
                          value={addAccel}
                          onChange={(e) => setAddAccel(e.target.value)}
                          placeholder="3.2s"
                          className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-2 py-1.5 text-white"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold transition-all cursor-pointer shadow-md shadow-amber-400/5"
                  >
                    Publish Vehicle Listing
                  </button>
                </form>
              </div>

              {/* Operations Logs (bookings & messages) */}
              <div className="lg:col-span-2 space-y-8">
                
                {/* Bookings log */}
                <div className="rounded-2xl bg-zinc-950 border border-zinc-900 p-6">
                  <h3 className="font-display font-bold text-lg text-white mb-6">Clients Scheduled Appointments</h3>
                  
                  {adminBookings.length === 0 ? (
                    <p className="text-zinc-500 text-xs text-center py-6">No client test drive slots are scheduled.</p>
                  ) : (
                    <div className="space-y-4">
                      {adminBookings.map((bk) => (
                        <div key={bk.id} className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <h4 className="font-bold text-xs text-white">{bk.carName}</h4>
                            <p className="text-[10px] text-zinc-400 font-sans">
                              Client: <span className="text-white font-semibold">{bk.userName}</span> ({bk.city})
                            </p>
                            <p className="text-[9px] text-zinc-500 font-mono mt-1">{bk.dealer}</p>
                          </div>

                          <div className="flex items-center gap-4 text-xs">
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-zinc-500 uppercase block">Timeslot</span>
                              <span className="text-zinc-300 font-semibold">{bk.date} @ {bk.timeSlot.split(' ')[0]}</span>
                            </div>

                            <div className="flex items-center gap-2">
                              {bk.status === 'Confirmed' ? (
                                <>
                                  <button
                                    onClick={() => handleAdminUpdateStatus(bk.id, 'Completed')}
                                    className="px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-[10px] cursor-pointer"
                                  >
                                    Done
                                  </button>
                                  <button
                                    onClick={() => handleAdminUpdateStatus(bk.id, 'Cancelled')}
                                    className="px-2 py-1 rounded bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-[10px] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${
                                  bk.status === 'Completed'
                                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                    : 'bg-red-500/10 border-red-500/20 text-red-400'
                                }`}>
                                  {bk.status}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Showroom listings management panel */}
                <div className="rounded-2xl bg-zinc-950 border border-zinc-900 p-6">
                  <h3 className="font-display font-bold text-lg text-white mb-6">Showroom Inventory Management</h3>
                  <div className="space-y-3">
                    {cars.map((car) => (
                      <div key={car.id} className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-900 flex items-center justify-between text-xs gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-14 h-9 rounded bg-zinc-800 overflow-hidden shrink-0">
                            <img src={car.image} alt={car.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-white truncate">{car.brand} {car.name}</h4>
                            <p className="text-[10px] text-zinc-500 mt-0.5 font-mono">${car.price.toLocaleString()}</p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleAdminDeleteCar(car.id)}
                          className="p-2 rounded-lg bg-zinc-900 hover:bg-red-500/10 text-zinc-500 hover:text-red-400 border border-zinc-850 cursor-pointer"
                          title="Delete vehicle"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Messages log */}
                <div className="rounded-2xl bg-zinc-950 border border-zinc-900 p-6">
                  <h3 className="font-display font-bold text-lg text-white mb-6">Concierge Messages Log</h3>
                  {adminContacts.length === 0 ? (
                    <p className="text-zinc-500 text-xs text-center py-6">No communications received.</p>
                  ) : (
                    <div className="space-y-4">
                      {adminContacts.map((msg) => (
                        <div key={msg.id} className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-900 space-y-2">
                          <div className="flex items-center justify-between text-[11px]">
                            <div>
                              <span className="font-semibold text-white">{msg.name}</span>{' '}
                              <span className="text-zinc-500">({msg.email})</span>
                            </div>
                            <span className="text-zinc-500 font-mono text-[10px]">{msg.date}</span>
                          </div>
                          <p className="text-zinc-300 text-xs font-sans leading-relaxed">{msg.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ==================== AI RECOMMENDATION PAGE ==================== */}
        {activeTab === 'ai-concierge' && (
          <div className="max-w-4xl mx-auto px-4 py-16 select-none animate-in fade-in duration-300 space-y-12">
            
            <div className="text-center space-y-3">
              <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">Intelligent Recommendation Engine</span>
              <h1 className="font-display font-extrabold text-4xl text-white">CarHub AI Concierge Matchmaker</h1>
              <p className="text-zinc-400 text-xs sm:text-sm max-w-md mx-auto">
                Evaluate your budget, engine preferences, and daily driving traits with our real-time smart AI recommendation wizard.
              </p>
            </div>

            <div className="rounded-3xl bg-zinc-950 border border-zinc-900 p-8 shadow-2xl space-y-8">
              
              <form onSubmit={handleAiConciergeRecommend} className="space-y-6 text-xs">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  {/* Budget input */}
                  <div className="space-y-2">
                    <label className="text-zinc-400 uppercase font-semibold">Maximum MSRP Budget ($)</label>
                    <input
                      type="number"
                      required
                      value={aiBudget}
                      onChange={(e) => setAiBudget(e.target.value)}
                      placeholder="120000"
                      className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-4 py-3 text-white"
                    />
                  </div>

                  {/* Fuel Choice */}
                  <div className="space-y-2">
                    <label className="text-zinc-400 uppercase font-semibold">Power Architecture</label>
                    <select
                      value={aiFuel}
                      onChange={(e) => setAiFuel(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-4 py-3 text-white"
                    >
                      <option value="EV">Pure Electric (EV) Focus</option>
                      <option value="Hybrid">Hybrid/PHEV Flexibility</option>
                      <option value="Petrol">Classic Petrol Track Performance</option>
                      <option value="Any">Any Architecture</option>
                    </select>
                  </div>

                </div>

                {/* Intended Use / Lifestyle */}
                <div className="space-y-2">
                  <label className="text-zinc-400 uppercase font-semibold">Intended Use & Lifestyle</label>
                  <select
                    value={aiLifestyle}
                    onChange={(e) => setAiLifestyle(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl px-4 py-3 text-white"
                  >
                    <option value="Track Performance & Styling">Track Performance & Executive Styling</option>
                    <option value="Daily commute & Silent luxury">Daily Commute & Silent Luxury Cabin</option>
                    <option value="Family comfort & Long touring range">Family Comfort & Long Touring Range</option>
                    <option value="Weekend track hypercar collector">Weekend Track Collector Car</option>
                  </select>
                </div>

                {/* Extra prompt parameters */}
                <div className="space-y-2">
                  <label className="text-zinc-400 uppercase font-semibold">Extra Preferences (Optional)</label>
                  <textarea
                    value={aiExtra}
                    onChange={(e) => setAiExtra(e.target.value)}
                    placeholder="e.g., Looking for a model with yoke steering wheel option, Hans Zimmer iconic soundtrack, or 9000 RPM track redline..."
                    rows={3}
                    className="w-full bg-zinc-900 border border-zinc-850 focus:border-amber-400 focus:outline-none rounded-xl p-3.5 text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={aiLoading}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-bold text-sm shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="h-5 w-5" />
                  {aiLoading ? 'AI is evaluating options...' : 'Find Matches'}
                </button>

              </form>

              {/* AI MATCH RESULT PANEL */}
              {aiResult && (
                <div className="pt-8 border-t border-zinc-900 space-y-6 animate-in slide-in-from-top-4 duration-300 text-xs leading-relaxed">
                  
                  <div className="p-1.5 w-fit rounded-lg bg-amber-400/10 text-amber-400 border border-amber-400/20 uppercase font-bold tracking-widest">
                    Best Match Identified
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                    
                    {/* Main Match details */}
                    <div className="md:col-span-2 space-y-4">
                      
                      {/* Car Details quick link card */}
                      {aiResult.recommendedCarId && (
                        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-850 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-[10px] text-zinc-500 uppercase font-bold">Recommended Model</p>
                            <p className="font-display font-extrabold text-lg text-white mt-0.5">
                              {aiResult.recommendedCarId.replace(/-/g, ' ').toUpperCase()}
                            </p>
                          </div>
                          <button
                            onClick={() => handleViewDetails(aiResult.recommendedCarId)}
                            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold transition-all cursor-pointer text-xs"
                          >
                            View Specs
                          </button>
                        </div>
                      )}

                      <div className="space-y-1">
                        <span className="text-zinc-500 font-semibold uppercase">Why this car fits:</span>
                        <p className="text-zinc-300">{aiResult.matchReason}</p>
                      </div>

                      {aiResult.expertBuyingTip && (
                        <div className="p-4 rounded-xl bg-amber-400/5 border border-amber-400/15">
                          <span className="text-amber-400 font-bold uppercase tracking-wide block mb-1">
                            Expert Buying Insights
                          </span>
                          <p className="text-zinc-300">{aiResult.expertBuyingTip}</p>
                        </div>
                      )}

                    </div>

                    {/* Alternative Match Card */}
                    {aiResult.alternativeCarId && (
                      <div className="p-5 rounded-2xl bg-zinc-900/40 border border-zinc-900 space-y-3 text-center">
                        <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block">
                          Runner Up Option
                        </span>
                        <h4 className="font-display font-bold text-base text-white">
                          {aiResult.alternativeCarId.replace(/-/g, ' ').toUpperCase()}
                        </h4>
                        <p className="text-zinc-400 text-[11px] leading-relaxed">
                          An alternate outstanding choice matching your luxury criteria.
                        </p>
                        <button
                          onClick={() => handleViewDetails(aiResult.alternativeCarId)}
                          className="w-full py-2 rounded-lg bg-zinc-850 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 text-xs cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                    )}

                  </div>

                </div>
              )}

            </div>

          </div>
        )}

      </main>

      {/* Floating Interactive AI Chatbot and Voice Search */}
      <Chatbot token={token} onViewDetails={handleViewDetails} />

      {/* Multi Compare Overlay Modal */}
      <CompareModal
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        compareList={compareList}
        onRemoveFromCompare={(id) => setCompareList((prev) => prev.filter((c) => c.id !== id))}
        onClearCompare={() => setCompareList([])}
        onViewDetails={handleViewDetails}
      />

      {/* Structured luxury footer */}
      <Footer setActiveTab={setActiveTab} />

    </div>
  );
}
