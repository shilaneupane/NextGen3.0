import React, { useState, useEffect, useMemo, useContext, createContext } from 'react';
import {
  Film, Search, Ticket, Bell, User, Play, Star, Clock, MapPin, Calendar,
  ChevronRight, ChevronLeft, Check, X, CreditCard, Wallet, QrCode,
  Sparkles, Shield, Building2, Users, BarChart3, Settings, Plus, Trash2,
  Edit3, AlertCircle, CheckCircle2, Info, LogOut, LogIn, UserPlus,
  Popcorn, Armchair, Eye, Download, RefreshCw, SlidersHorizontal,
  TrendingUp, DollarSign, Percent, Lock, Unlock, Award, Flame, Compass
} from 'lucide-react';

// ============================================================================
// 1. INITIAL SEED DATA & HELPERS
// ============================================================================

const STORAGE_KEY = 'nextgen_cinema_platform_state_v1';

const getRelativeDate = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

const formatDisplayDate = (dateStr) => {
  const today = getRelativeDate(0);
  const tomorrow = getRelativeDate(1);
  if (dateStr === today) return 'Today';
  if (dateStr === tomorrow) return 'Tomorrow';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const SNACK_CATALOG = [
  {
    id: 'snk-1',
    name: 'NextGen Signature Caramel Tub',
    category: 'Popcorn',
    description: 'Warm, hand-glazed golden caramel & sea-salt gourmet popcorn.',
    basePrice: 6.5,
    sizes: [
      { label: 'Regular', delta: 0 },
      { label: 'Large Tub', delta: 2.5 },
      { label: 'IMAX Mega Bucket', delta: 4.5 },
    ],
    flavors: ['Golden Caramel', 'Classic Salted Butter', 'White Cheddar'],
    badge: 'Bestseller',
    gradient: 'from-amber-500 to-orange-700',
  },
  {
    id: 'snk-2',
    name: 'Duo Blockbuster Combo',
    category: 'Combos',
    description: '1 Large Popcorn + 2 Chilled Sodas + Loaded Jalapeño Nachos.',
    basePrice: 14.5,
    sizes: [
      { label: 'Standard Duo', delta: 0 },
      { label: 'VIP Refillable Duo', delta: 4.0 },
    ],
    flavors: ['Caramel + Cola', 'Butter + Lemon-Lime', 'Cheese + Iced Tea'],
    badge: 'Save 20%',
    gradient: 'from-violet-600 to-indigo-800',
  },
  {
    id: 'snk-3',
    name: 'Loaded Queso & Salsa Nachos',
    category: 'Hot Food',
    description: 'Crispy blue & yellow corn tortilla chips with warm aged cheddar & pico.',
    basePrice: 8.0,
    sizes: [
      { label: 'Classic Tray', delta: 0 },
      { label: 'XL Shareable', delta: 3.0 },
    ],
    flavors: ['Mild Queso', 'Spicy Jalapeño', 'BBQ Pulled Jackfruit'],
    badge: 'Fresh Hot',
    gradient: 'from-rose-600 to-red-800',
  },
  {
    id: 'snk-4',
    name: 'Artisanal Cold Brew / Berry Fizz',
    category: 'Drinks',
    description: 'Chilled theatrical refreshment crafted for zero-spill cupholders.',
    basePrice: 4.5,
    sizes: [
      { label: 'Medium (16oz)', delta: 0 },
      { label: 'Large (24oz)', delta: 1.5 },
    ],
    flavors: ['Himalayan Berry Fizz', 'Nitro Vanilla Cold Brew', 'Classic Cola'],
    badge: 'Chilled',
    gradient: 'from-cyan-500 to-blue-800',
  },
  {
    id: 'snk-5',
    name: 'VIP Gourmet Slider & Truffle Fries',
    category: 'Hot Food',
    description: 'Three brioche sliders paired with parmesan-truffle waffle fries.',
    basePrice: 16.0,
    sizes: [
      { label: '3-Piece Platter', delta: 0 },
      { label: '6-Piece Feast', delta: 7.5 },
    ],
    flavors: ['Smoky Chipotle', 'Herb Garlic Aioli'],
    badge: 'VIP Seat Service',
    gradient: 'from-emerald-600 to-teal-800',
  },
];

const INITIAL_SETTINGS = {
  platformName: 'NextGen Cinema',
  convenienceFeePercent: 8,
  taxPercent: 13,
  freeCancelHours: 4,
  partialCancelHours: 1,
  partialRefundPercent: 50,
  maintenanceMode: false,
  promoCodes: {
    NEXTGEN20: { discountPercent: 20, label: '20% Off NextGen Cinema Welcome' },
    IMAX15: { discountPercent: 15, label: '15% Off Big Screen Experience' },
    SNACK10: { discountPercent: 10, label: '10% Off Tickets & Pre-Ordered Snacks' },
  },
};

const INITIAL_MOVIES = [
  {
    id: 'mov-1',
    title: 'Dune: Messiah of Arrakis',
    tagline: 'Beyond the horizon lies destiny.',
    synopsis: 'Paul Atreides faces the political and spiritual consequences of his ascension as Emperor of the Known Universe while a conspiracy brews among the Great Houses and the Bene Gesserit.',
    genres: ['Sci-Fi', 'Adventure', 'Drama'],
    language: 'English',
    duration: '2h 48m',
    rating: 9.2,
    votes: 14280,
    certificate: 'PG-13',
    status: 'NOW_SHOWING',
    popular: true,
    recommended: true,
    releaseDate: getRelativeDate(-12),
    director: 'Denis Villeneuve',
    cast: ['Timothée Chalamet', 'Zendaya', 'Florence Pugh', 'Javier Bardem'],
    formats: ['IMAX 2D', 'Dolby Atmos', 'Standard'],
    gradient: 'from-amber-600 via-orange-900 to-stone-950',
    accent: '#F59E0B',
    trailerDuration: '02:34',
    reviews: [
      { id: 'rev-1', user: 'Aarav Sharma', rating: 9.5, comment: 'Visual masterpiece! IMAX sound shook the entire theater.', date: '2 days ago' },
      { id: 'rev-2', user: 'Maya Lin', rating: 9.0, comment: 'Hans Zimmer score is transcendent. Must watch on the biggest screen.', date: '5 days ago' },
    ],
  },
  {
    id: 'mov-2',
    title: 'Cyberpunk: Neon Requiem',
    tagline: 'Every memory has a price.',
    synopsis: 'In 2099 Neo-Kyoto, a rogue memory-archivist uncovers a corporate syndicate rewriting human consciousness through neural implants.',
    genres: ['Action', 'Sci-Fi', 'Thriller'],
    language: 'English',
    duration: '2h 18m',
    rating: 8.8,
    votes: 9840,
    certificate: 'R',
    status: 'NOW_SHOWING',
    popular: true,
    recommended: true,
    releaseDate: getRelativeDate(-5),
    director: 'Katsuhiro Sato',
    cast: ['Keanu Reeves', 'Rinko Kikuchi', 'Oscar Isaac'],
    formats: ['IMAX 3D', 'Dolby Atmos', 'Standard'],
    gradient: 'from-fuchsia-600 via-indigo-900 to-slate-950',
    accent: '#EC4899',
    trailerDuration: '02:15',
    reviews: [
      { id: 'rev-3', user: 'Rohan Thapa', rating: 8.8, comment: 'Relentless neon-drenched action from start to finish.', date: '1 day ago' },
    ],
  },
  {
    id: 'mov-3',
    title: 'The Himalayan Odyssey',
    tagline: '8,848 meters between earth and sky.',
    synopsis: 'Based on true expeditions, a team of Sherpa mountaineers and international climbers brave an unprecedented winter storm on Everest.',
    genres: ['Drama', 'Adventure', 'Biography'],
    language: 'Nepali / English',
    duration: '2h 12m',
    rating: 9.4,
    votes: 11520,
    certificate: 'PG',
    status: 'NOW_SHOWING',
    popular: true,
    recommended: false,
    releaseDate: getRelativeDate(-8),
    director: 'Nima Sherpa',
    cast: ['Dayahang Rai', 'Tenzing Norgay Jr.', 'Miruna Magar'],
    formats: ['Dolby Atmos', 'Standard'],
    gradient: 'from-cyan-500 via-blue-900 to-slate-950',
    accent: '#06B6D4',
    trailerDuration: '02:08',
    reviews: [
      { id: 'rev-4', user: 'Sita Gurung', rating: 9.6, comment: 'Heart-stopping cinematography and deeply emotional tribute to Sherpas.', date: '3 days ago' },
    ],
  },
  {
    id: 'mov-4',
    title: 'Velvet Shadows',
    tagline: 'Trust no reflection.',
    synopsis: 'A Parisian jazz pianist becomes the prime suspect in an art heist after discovering a painting that predicts tomorrow’s headlines.',
    genres: ['Mystery', 'Thriller', 'Crime'],
    language: 'French / English',
    duration: '2h 04m',
    rating: 8.4,
    votes: 5320,
    certificate: 'PG-13',
    status: 'NOW_SHOWING',
    popular: false,
    recommended: true,
    releaseDate: getRelativeDate(-15),
    director: 'Claire Moreau',
    cast: ['Léa Seydoux', 'Mads Mikkelsen', 'Dev Patel'],
    formats: ['Standard', 'Dolby Atmos'],
    gradient: 'from-rose-600 via-purple-950 to-zinc-950',
    accent: '#F43F5E',
    trailerDuration: '01:58',
    reviews: [],
  },
  {
    id: 'mov-5',
    title: 'Astral Vanguard',
    tagline: 'Humanity’s last fleet awakens.',
    synopsis: 'When deep-space relays go silent across the Orion Arm, a retired frigate captain leads a crew of rookies into uncharted territory.',
    genres: ['Sci-Fi', 'Action'],
    language: 'English',
    duration: '2h 32m',
    rating: 8.9,
    votes: 3100,
    certificate: 'PG-13',
    status: 'COMING_SOON',
    popular: true,
    recommended: true,
    releaseDate: getRelativeDate(10),
    director: 'Gareth Edwards',
    cast: ['John Boyega', 'Rebecca Ferguson', 'Pedro Pascal'],
    formats: ['IMAX 3D', 'Dolby Atmos'],
    gradient: 'from-violet-600 via-indigo-950 to-black',
    accent: '#8B5CF6',
    trailerDuration: '02:41',
    reviews: [],
  },
  {
    id: 'mov-6',
    title: 'Monsoon Melodies',
    tagline: 'Two cities. One song.',
    synopsis: 'Two rival classical musicians separated by borders collaborate anonymously online, sparking a cultural phenomenon.',
    genres: ['Romance', 'Drama', 'Music'],
    language: 'Hindi',
    duration: '2h 15m',
    rating: 8.6,
    votes: 1890,
    certificate: 'U',
    status: 'COMING_SOON',
    popular: false,
    recommended: true,
    releaseDate: getRelativeDate(18),
    director: 'Zoya Akhtar',
    cast: ['Vikrant Massey', 'Triptii Dimri', 'A.R. Rahman'],
    formats: ['Dolby Atmos', 'Standard'],
    gradient: 'from-emerald-600 via-teal-950 to-slate-950',
    accent: '#10B981',
    trailerDuration: '02:20',
    reviews: [],
  },
];

const INITIAL_CINEMAS = [
  {
    id: 'cin-1',
    name: 'NextGen Cinema IMAX Multiplex - City Center',
    city: 'Bharatpur',
    address: 'Level 4, CG Landmark Mall, Bharatpur',
    distance: '1.2 km',
    amenities: ['IMAX Laser', 'Dolby Atmos', 'Recliners', 'Gourmet Lounge'],
    active: true,
    screens: [
      {
        id: 'scr-1',
        name: 'Audi 1 - IMAX Laser',
        format: 'IMAX 2D',
        rows: 8,
        cols: 12,
        vipRows: [6, 7], // 0-indexed bottom 2 rows are VIP Recliners
        premiumRows: [3, 4, 5],
        blockedSeats: ['D6', 'D7'],
      },
      {
        id: 'scr-2',
        name: 'Audi 2 - Dolby Atmos 3D',
        format: 'Dolby Atmos',
        rows: 7,
        cols: 10,
        vipRows: [5, 6],
        premiumRows: [2, 3, 4],
        blockedSeats: [],
      },
    ],
  },
  {
    id: 'cin-2',
    name: 'NextGen Cinema Luxe - Narayani Riverside',
    city: 'Bharatpur',
    address: 'Riverside Plaza, Narayangarh',
    distance: '3.4 km',
    amenities: ['4K Projection', 'Dolby 7.1', 'Couple Loungers', 'Free Parking'],
    active: true,
    screens: [
      {
        id: 'scr-3',
        name: 'Gold Class Screen 1',
        format: 'Dolby Atmos',
        rows: 6,
        cols: 10,
        vipRows: [4, 5],
        premiumRows: [2, 3],
        blockedSeats: ['B5'],
      },
    ],
  },
  {
    id: 'cin-3',
    name: 'NextGen Cinema Grand - Kathmandu Hub',
    city: 'Kathmandu',
    address: 'Durbar Marg, Kathmandu',
    distance: '146 km',
    amenities: ['IMAX 3D', 'VIP Skybox', 'Valet Parking'],
    active: true,
    screens: [
      {
        id: 'scr-4',
        name: 'Grand IMAX Hall',
        format: 'IMAX 3D',
        rows: 8,
        cols: 12,
        vipRows: [6, 7],
        premiumRows: [3, 4, 5],
        blockedSeats: [],
      },
    ],
  },
];

const buildInitialShowtimes = () => {
  const d0 = getRelativeDate(0);
  const d1 = getRelativeDate(1);
  const d2 = getRelativeDate(2);
  return [
    { id: 'sh-1', movieId: 'mov-1', cinemaId: 'cin-1', screenId: 'scr-1', date: d0, time: '14:30', basePrice: 12, format: 'IMAX 2D' },
    { id: 'sh-2', movieId: 'mov-1', cinemaId: 'cin-1', screenId: 'scr-1', date: d0, time: '18:45', basePrice: 15, format: 'IMAX 2D' },
    { id: 'sh-3', movieId: 'mov-1', cinemaId: 'cin-1', screenId: 'scr-1', date: d0, time: '22:15', basePrice: 14, format: 'IMAX 2D' },
    { id: 'sh-4', movieId: 'mov-1', cinemaId: 'cin-2', screenId: 'scr-3', date: d0, time: '17:00', basePrice: 11, format: 'Dolby Atmos' },
    { id: 'sh-5', movieId: 'mov-2', cinemaId: 'cin-1', screenId: 'scr-2', date: d0, time: '16:00', basePrice: 13, format: 'Dolby Atmos' },
    { id: 'sh-6', movieId: 'mov-2', cinemaId: 'cin-1', screenId: 'scr-2', date: d0, time: '20:30', basePrice: 15, format: 'IMAX 3D' },
    { id: 'sh-7', movieId: 'mov-3', cinemaId: 'cin-1', screenId: 'scr-2', date: d0, time: '13:00', basePrice: 10, format: 'Dolby Atmos' },
    { id: 'sh-8', movieId: 'mov-3', cinemaId: 'cin-2', screenId: 'scr-3', date: d0, time: '19:30', basePrice: 11, format: 'Standard' },
    { id: 'sh-9', movieId: 'mov-4', cinemaId: 'cin-2', screenId: 'scr-3', date: d0, time: '21:30', basePrice: 10, format: 'Standard' },
    // Tomorrow & Day +2
    { id: 'sh-10', movieId: 'mov-1', cinemaId: 'cin-1', screenId: 'scr-1', date: d1, time: '15:00', basePrice: 14, format: 'IMAX 2D' },
    { id: 'sh-11', movieId: 'mov-1', cinemaId: 'cin-1', screenId: 'scr-1', date: d1, time: '19:30', basePrice: 16, format: 'IMAX 2D' },
    { id: 'sh-12', movieId: 'mov-2', cinemaId: 'cin-1', screenId: 'scr-2', date: d1, time: '18:00', basePrice: 14, format: 'Dolby Atmos' },
    { id: 'sh-13', movieId: 'mov-3', cinemaId: 'cin-1', screenId: 'scr-1', date: d2, time: '17:30', basePrice: 12, format: 'Dolby Atmos' },
    { id: 'sh-14', movieId: 'mov-1', cinemaId: 'cin-3', screenId: 'scr-4', date: d0, time: '19:00', basePrice: 16, format: 'IMAX 3D' },
  ];
};

const INITIAL_USERS = [
  { id: 'usr-1', name: 'Aarav Sharma', email: 'aarav@nextgencinema.app', phone: '+977-9841001122', role: 'CUSTOMER', active: true, loyaltyPoints: 450 },
  { id: 'usr-2', name: 'Priya Adhikari', email: 'admin.bharatpur@nextgencinema.app', phone: '+977-9855002233', role: 'CINEMA_ADMIN', cinemaId: 'cin-1', active: true },
  { id: 'usr-3', name: 'Bikram Karki', email: 'admin.riverside@nextgencinema.app', phone: '+977-9855004455', role: 'CINEMA_ADMIN', cinemaId: 'cin-2', active: true },
  { id: 'usr-4', name: 'Elena Vance (Super Admin)', email: 'super@nextgencinema.app', phone: '+977-9801009999', role: 'SUPER_ADMIN', active: true },
  { id: 'usr-5', name: 'Maya Lin', email: 'maya@nextgencinema.app', phone: '+977-9812345678', role: 'CUSTOMER', active: true, loyaltyPoints: 220 },
];

const buildInitialBookings = () => {
  const d0 = getRelativeDate(0);
  const dPast = getRelativeDate(-4);
  return [
    {
      id: 'NG-89421',
      userId: 'usr-1',
      userName: 'Aarav Sharma',
      movieId: 'mov-1',
      cinemaId: 'cin-1',
      screenId: 'scr-1',
      showtimeId: 'sh-2',
      date: d0,
      time: '18:45',
      seats: ['G5', 'G6'],
      snackItems: [
        {
          id: 'snk-1',
          name: 'NextGen Signature Caramel Tub',
          size: 'Large Tub',
          flavor: 'Golden Caramel',
          qty: 1,
          unitPrice: 9.0,
        },
      ],
      snackFulfillment: 'IN_SEAT_DELIVERY',
      combo: 'NextGen Signature Caramel Tub (Large Tub • Golden Caramel) ×1',
      subtotal: 54,
      discount: 0,
      fees: 4.32,
      tax: 7.02,
      totalPaid: 65.34,
      paymentMethod: 'Apple Pay / Wallet',
      status: 'CONFIRMED',
      bookedAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    },
    {
      id: 'NG-77310',
      userId: 'usr-5',
      userName: 'Maya Lin',
      movieId: 'mov-1',
      cinemaId: 'cin-1',
      screenId: 'scr-1',
      showtimeId: 'sh-2',
      date: d0,
      time: '18:45',
      seats: ['E4', 'E5', 'E6'],
      snackItems: [],
      snackFulfillment: 'EXPRESS_PICKUP',
      combo: null,
      subtotal: 45,
      discount: 9,
      fees: 2.88,
      tax: 4.68,
      totalPaid: 43.56,
      paymentMethod: 'Visa •••• 4242',
      status: 'CONFIRMED',
      bookedAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
    },
    {
      id: 'NG-61209',
      userId: 'usr-1',
      userName: 'Aarav Sharma',
      movieId: 'mov-3',
      cinemaId: 'cin-1',
      screenId: 'scr-2',
      showtimeId: 'sh-past',
      date: dPast,
      time: '19:00',
      seats: ['D4', 'D5'],
      snackItems: [
        {
          id: 'snk-3',
          name: 'Loaded Queso & Salsa Nachos',
          size: 'Classic Tray',
          flavor: 'Mild Queso',
          qty: 1,
          unitPrice: 8.0,
        },
      ],
      snackFulfillment: 'EXPRESS_PICKUP',
      combo: 'Loaded Queso & Salsa Nachos (Classic Tray) ×1',
      subtotal: 28,
      discount: 0,
      fees: 2.24,
      tax: 3.64,
      totalPaid: 33.88,
      paymentMethod: 'eSewa / Khalti Digital',
      status: 'COMPLETED',
      bookedAt: new Date(Date.now() - 3600 * 1000 * 100).toISOString(),
    },
  ];
};

const INITIAL_NOTIFICATIONS = [
  {
    id: 'not-1',
    userId: 'usr-1',
    type: 'REMINDER',
    title: 'Showtime Reminder: Dune: Messiah of Arrakis',
    message: 'Your IMAX 2D screening at NextGen Cinema City Center starts today at 18:45. Seats: G5, G6.',
    time: '35 mins ago',
    read: false,
  },
  {
    id: 'not-2',
    userId: 'usr-1',
    type: 'BOOKING',
    title: 'Ticket & Pre-Ordered Snacks Confirmed (#NG-89421)',
    message: 'Your digital QR ticket & In-Seat Caramel Tub delivery are ready at Audi 1.',
    time: '5 hours ago',
    read: true,
  },
  {
    id: 'not-3',
    userId: 'usr-1',
    type: 'PROMO',
    title: 'Weekend IMAX & Snacks Offer!',
    message: 'Use promo code NEXTGEN20 at checkout for 20% off tickets & pre-ordered snacks.',
    time: '1 day ago',
    read: false,
  },
];

// ============================================================================
// 2. CONTEXT & GLOBAL STORE
// ============================================================================

const AppContext = createContext(null);

const AppProvider = ({ children }) => {
  const loadInitialState = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load state:', e);
    }
    return {
      movies: INITIAL_MOVIES,
      cinemas: INITIAL_CINEMAS,
      showtimes: buildInitialShowtimes(),
      users: INITIAL_USERS,
      bookings: buildInitialBookings(),
      notifications: INITIAL_NOTIFICATIONS,
      settings: INITIAL_SETTINGS,
    };
  };

  const [state, setState] = useState(loadInitialState);
  const [currentUser, setCurrentUser] = useState(INITIAL_USERS[0]); // Default logged in as Customer for instant exploration
  const [showSplash, setShowSplash] = useState(true);
  const [authMode, setAuthMode] = useState(null); // null | 'LOGIN' | 'REGISTER'
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to persist state:', e);
    }
  }, [state]);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1400);
    return () => clearTimeout(timer);
  }, []);

  const notifyToast = (title, description = '', variant = 'success') => {
    const id = 'toast-' + Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, title, description, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const pushUserNotification = (userId, type, title, message) => {
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: 'not-' + Date.now(),
          userId,
          type,
          title,
          message,
          time: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = {
      movies: INITIAL_MOVIES,
      cinemas: INITIAL_CINEMAS,
      showtimes: buildInitialShowtimes(),
      users: INITIAL_USERS,
      bookings: buildInitialBookings(),
      notifications: INITIAL_NOTIFICATIONS,
      settings: INITIAL_SETTINGS,
    };
    setState(fresh);
    setCurrentUser(INITIAL_USERS[0]);
    notifyToast('Demo Data Reset', 'All movies, seats, and bookings restored to default.', 'info');
  };

  const switchRoleQuickly = (role) => {
    const targetUser = state.users.find((u) => u.role === role && u.active) || state.users[0];
    setCurrentUser(targetUser);
    setAuthMode(null);
    notifyToast(`Switched to ${role.replace('_', ' ')}`, `Signed in as ${targetUser.name}`, 'info');
  };

  return (
    <AppContext.Provider
      value={{
        state,
        setState,
        currentUser,
        setCurrentUser,
        showSplash,
        setShowSplash,
        authMode,
        setAuthMode,
        notifyToast,
        pushUserNotification,
        resetDemoData,
        switchRoleQuickly,
      }}
    >
      {children}
      {/* Global Toast Container */}
      <div className="fixed bottom-20 md:bottom-6 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 md:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border backdrop-blur-xl shadow-2xl transition-all animate-fade-in ${
              t.variant === 'error'
                ? 'bg-rose-950/90 border-rose-500/40 text-rose-100'
                : t.variant === 'info'
                ? 'bg-indigo-950/90 border-indigo-500/40 text-indigo-100'
                : 'bg-emerald-950/90 border-emerald-500/40 text-emerald-100'
            }`}
          >
            {t.variant === 'error' ? (
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            ) : t.variant === 'info' ? (
              <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">{t.title}</p>
              {t.description && <p className="text-xs opacity-85 mt-0.5">{t.description}</p>}
            </div>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
};

// ============================================================================
// 3. SHARED UI COMPONENTS (QR CODE, TRAILER MODAL, POSTER ART)
// ============================================================================

const ScannableQRCode = ({ value, size = 148 }) => {
  // Deterministic pseudo-matrix QR pattern derived from booking ID string
  const grid = 21;
  const cells = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
      hash = (hash << 5) - hash + value.charCodeAt(i);
      hash |= 0;
    }
    const matrix = [];
    for (let r = 0; r < grid; r++) {
      const row = [];
      for (let c = 0; c < grid; c++) {
        // Finder patterns in 3 corners
        const inTopLeft = r < 7 && c < 7;
        const inTopRight = r < 7 && c >= grid - 7;
        const inBottomLeft = r >= grid - 7 && c < 7;
        if (inTopLeft || inTopRight || inBottomLeft) {
          const lr = inBottomLeft ? r - (grid - 7) : r;
          const lc = inTopRight ? c - (grid - 7) : c;
          const isBorder = lr === 0 || lr === 6 || lc === 0 || lc === 6;
          const isCenter = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
          row.push(isBorder || isCenter);
        } else {
          const seed = Math.abs(Math.sin(hash + r * 31 + c * 17) * 10000);
          row.push(seed - Math.floor(seed) > 0.48);
        }
      }
      matrix.push(row);
    }
    return matrix;
  }, [value]);

  const cellSize = size / grid;

  return (
    <div className="p-3 bg-white rounded-2xl shadow-inner inline-flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <rect width={size} height={size} fill="#FFFFFF" />
        {cells.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize + 0.2}
                height={cellSize + 0.2}
                fill="#0B0D13"
                rx={0.5}
              />
            ) : null
          )
        )}
      </svg>
      <span className="text-[10px] font-mono font-bold tracking-widest text-slate-800 mt-1.5">
        {value}
      </span>
    </div>
  );
};

const MoviePosterArt = ({ movie, className = '', showBadge = true }) => (
  <div className={`relative overflow-hidden bg-gradient-to-br ${movie.gradient} ${className}`}>
    {/* Theatrical lighting & geometric film art */}
    <div
      className="absolute inset-0 opacity-35"
      style={{
        backgroundImage: `radial-gradient(circle at 25% 20%, ${movie.accent}, transparent 55%), radial-gradient(circle at 80% 85%, rgba(255,255,255,0.18), transparent 45%)`,
      }}
    />
    <div className="absolute -right-6 -bottom-6 opacity-15">
      <Film className="w-32 h-32 text-white rotate-12" />
    </div>
    <div className="relative h-full p-3.5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-1">
        {showBadge && (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-black/50 backdrop-blur-md text-white border border-white/15">
            {movie.certificate}
          </span>
        )}
        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/50 backdrop-blur-md text-amber-300 flex items-center gap-1 border border-white/10">
          <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
          {movie.rating.toFixed(1)}
        </span>
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-widest text-white/75 font-medium truncate">
          {movie.genres.slice(0, 2).join(' • ')}
        </p>
        <h4 className="text-white font-extrabold text-sm sm:text-base leading-tight line-clamp-2 drop-shadow">
          {movie.title}
        </h4>
      </div>
    </div>
  </div>
);

const TrailerModal = ({ movie, onClose, onBook }) => {
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(18);

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 1));
    }, 350);
    return () => clearInterval(interval);
  }, [playing]);

  if (!movie) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#121622] border border-white/15 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
              Official Trailer
            </span>
            <h3 className="font-bold text-white text-sm sm:text-base truncate">{movie.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Simulated Theatrical Widescreen Trailer Player */}
        <div className={`relative aspect-video bg-gradient-to-br ${movie.gradient} flex flex-col items-center justify-center p-6 text-center overflow-hidden`}>
          <div
            className="absolute inset-0 transition-transform duration-1000"
            style={{
              transform: playing ? 'scale(1.08)' : 'scale(1)',
              backgroundImage: `radial-gradient(circle at ${30 + (progress % 40)}% 40%, ${movie.accent}66, transparent 60%)`,
            }}
          />
          <div className="relative z-10 max-w-md space-y-3">
            <p className="text-xs uppercase tracking-[0.25em] text-white/75 font-semibold">
              {playing ? 'NOW PREVIEWING IN 4K DOLBY VISION' : 'TRAILER PAUSED'}
            </p>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight drop-shadow-lg">
              {movie.title}
            </h2>
            <p className="text-sm text-white/85 italic">"{movie.tagline}"</p>
            <p className="text-xs text-white/70">Directed by {movie.director}</p>
          </div>

          {/* Player Controls */}
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4">
            <div
              className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden cursor-pointer mb-3"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const pct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                setProgress(Math.max(0, Math.min(100, pct)));
              }}
            >
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-rose-500 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-200">
              <button
                onClick={() => setPlaying(!playing)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 font-semibold transition"
              >
                {playing ? 'Pause' : 'Play'}
              </button>
              <span className="font-mono text-slate-300">
                00:{String(Math.floor((progress / 100) * 59)).padStart(2, '0')} / {movie.trailerDuration}
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-[#0E111A] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            Formats: <span className="text-slate-200 font-medium">{movie.formats.join(', ')}</span>
          </div>
          {movie.status === 'NOW_SHOWING' && onBook && (
            <button
              onClick={() => {
                onClose();
                onBook(movie);
              }}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-rose-600 hover:from-violet-500 hover:to-rose-500 text-white text-sm font-bold shadow-lg shadow-violet-600/25 transition"
            >
              Book Tickets Now
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. SPLASH & AUTHENTICATION SCREENS (LOGIN / REGISTER / 1-CLICK DEMO)
// ============================================================================

const SplashScreen = ({ onSkip }) => (
  <div
    onClick={onSkip}
    className="fixed inset-0 z-[90] bg-[#07080C] flex flex-col items-center justify-center p-6 cursor-pointer select-none"
  >
    <div className="relative">
      <div className="absolute -inset-6 rounded-full bg-gradient-to-tr from-violet-600/30 to-rose-600/30 blur-2xl animate-pulse" />
      <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-rose-600 flex items-center justify-center shadow-2xl border border-white/20">
        <Film className="w-10 h-10 text-white" />
      </div>
    </div>
    <h1 className="mt-6 text-3xl sm:text-4xl font-black tracking-tight text-white text-center">
      NextGen{' '}
      <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-rose-400">
        Cinema
      </span>
    </h1>
    <p className="mt-2 text-xs sm:text-sm text-slate-400 tracking-wide text-center">
      NextGen Cinema & Movie Ticket Booking Platform
    </p>
    <div className="mt-8 w-40 h-1 bg-white/10 rounded-full overflow-hidden">
      <div className="h-full bg-gradient-to-r from-violet-500 to-rose-500 w-full animate-pulse" />
    </div>
  </div>
);

const AuthModal = () => {
  const { state, setState, setCurrentUser, authMode, setAuthMode, notifyToast } = useContext(AppContext);
  const [isRegister, setIsRegister] = useState(authMode === 'REGISTER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('demo1234');

  useEffect(() => {
    setIsRegister(authMode === 'REGISTER');
  }, [authMode]);

  if (!authMode) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isRegister) {
      if (!name.trim() || !email.trim()) {
        notifyToast('Missing fields', 'Please provide your full name and email.', 'error');
        return;
      }
      const existing = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        notifyToast('Email already registered', 'Please sign in instead.', 'error');
        return;
      }
      const newUser = {
        id: 'usr-' + Date.now(),
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || '+977-9800000000',
        role: 'CUSTOMER',
        active: true,
        loyaltyPoints: 100,
      };
      setState((prev) => ({ ...prev, users: [...prev.users, newUser] }));
      setCurrentUser(newUser);
      setAuthMode(null);
      notifyToast('Welcome to NextGen Cinema!', 'Account created with 100 bonus loyalty points.');
    } else {
      const found = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!found) {
        notifyToast('Account not found', 'Try one of the 1-click demo accounts below.', 'error');
        return;
      }
      if (!found.active) {
        notifyToast('Account Suspended', 'Contact Super Admin for access restoration.', 'error');
        return;
      }
      setCurrentUser(found);
      setAuthMode(null);
      notifyToast(`Welcome back, ${found.name}!`);
    }
  };

  const quickLogin = (role) => {
    const user = state.users.find((u) => u.role === role && u.active);
    if (user) {
      setCurrentUser(user);
      setAuthMode(null);
      notifyToast(`Signed in as ${user.name}`, `Role: ${role.replace('_', ' ')}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#121622] border border-white/15 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative">
        <button
          onClick={() => setAuthMode(null)}
          className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-400"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-rose-600 flex items-center justify-center">
            <Film className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">
              {isRegister ? 'Create Account' : 'Sign In to NextGen Cinema'}
            </h2>
            <p className="text-xs text-slate-400">Book tickets, pre-order snacks & manage cinemas</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Suman Adhikari"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+977-98XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-violet-500"
                />
              </div>
            </>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarav@nextgencinema.app"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-violet-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-rose-600 hover:from-violet-500 hover:to-rose-500 text-white font-bold text-sm shadow-lg shadow-violet-600/25 transition"
          >
            {isRegister ? 'Register & Start Booking' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 pt-5 border-t border-white/10">
          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-2.5 text-center">
            Instant 1-Click Demo Login
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => quickLogin('CUSTOMER')}
              className="p-2.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 text-xs font-semibold text-center transition"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => quickLogin('CINEMA_ADMIN')}
              className="p-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold text-center transition"
            >
              Cinema Admin
            </button>
            <button
              type="button"
              onClick={() => quickLogin('SUPER_ADMIN')}
              className="p-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold text-center transition"
            >
              Super Admin
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-slate-400">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="text-violet-400 font-semibold hover:underline"
          >
            {isRegister ? 'Sign In' : 'Create Account'}
          </button>
        </p>
      </div>
    </div>
  );
};

// ============================================================================
// 5. CUSTOMER PORTAL (HOME, SEARCH, DETAILS, SEAT BOOKING, PRE-SNACKS, PAYMENT, QR)
// ============================================================================

const SnackConfiguratorList = ({
  cart,
  onUpdateCart,
  fulfillment,
  onChangeFulfillment,
  categoryFilter = 'ALL',
  onChangeCategory,
}) => {
  const [selectedSizes, setSelectedSizes] = useState({});
  const [selectedFlavors, setSelectedFlavors] = useState({});

  const categories = ['ALL', 'Combos', 'Popcorn', 'Hot Food', 'Drinks'];
  const visibleSnacks =
    categoryFilter === 'ALL'
      ? SNACK_CATALOG
      : SNACK_CATALOG.filter((s) => s.category === categoryFilter);

  const getChosenSize = (item) => selectedSizes[item.id] || item.sizes[0];
  const getChosenFlavor = (item) => selectedFlavors[item.id] || item.flavors[0];

  const addSnackItem = (item) => {
    const sizeObj = getChosenSize(item);
    const flavor = getChosenFlavor(item);
    const unitPrice = Math.round((item.basePrice + sizeObj.delta) * 100) / 100;
    const key = `${item.id}|${sizeObj.label}|${flavor}`;

    const existing = cart.find((c) => c.key === key);
    if (existing) {
      onUpdateCart(
        cart.map((c) => (c.key === key ? { ...c, qty: c.qty + 1 } : c))
      );
    } else {
      onUpdateCart([
        ...cart,
        {
          key,
          id: item.id,
          name: item.name,
          size: sizeObj.label,
          flavor,
          qty: 1,
          unitPrice,
        },
      ]);
    }
  };

  const adjustQty = (key, delta) => {
    onUpdateCart(
      cart
        .map((c) => (c.key === key ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  return (
    <div className="space-y-4">
      {/* Delivery / Pickup Selector */}
      <div className="grid sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onChangeFulfillment('IN_SEAT_DELIVERY')}
          className={`p-3.5 rounded-2xl border text-left transition ${
            fulfillment === 'IN_SEAT_DELIVERY'
              ? 'bg-amber-500/15 border-amber-500 text-white'
              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-amber-300">🍿 In-Seat Express Delivery</span>
            {fulfillment === 'IN_SEAT_DELIVERY' && <Check className="w-4 h-4 text-amber-400" />}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Delivered hot right to your reserved seat 10 mins into previews.
          </p>
        </button>
        <button
          type="button"
          onClick={() => onChangeFulfillment('EXPRESS_PICKUP')}
          className={`p-3.5 rounded-2xl border text-left transition ${
            fulfillment === 'EXPRESS_PICKUP'
              ? 'bg-violet-500/15 border-violet-500 text-white'
              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-violet-300">⚡ VIP Counter Fast-Track</span>
            {fulfillment === 'EXPRESS_PICKUP' && <Check className="w-4 h-4 text-violet-400" />}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Skip the lobby queue—scan your QR pass at the Express Snack Bar.
          </p>
        </button>
      </div>

      {/* Category Pills */}
      {onChangeCategory && (
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onChangeCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                categoryFilter === cat
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Snack Menu Cards */}
      <div className="space-y-3">
        {visibleSnacks.map((item) => {
          const chosenSize = getChosenSize(item);
          const chosenFlavor = getChosenFlavor(item);
          const livePrice = item.basePrice + chosenSize.delta;
          const matchingInCart = cart.filter((c) => c.id === item.id);
          const totalItemQty = matchingInCart.reduce((s, c) => s + c.qty, 0);

          return (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-amber-500/35 transition space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.gradient} flex items-center justify-center shrink-0 shadow`}
                  >
                    <Popcorn className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-white text-sm">{item.name}</h4>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300">
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-base font-black text-amber-300">${livePrice.toFixed(2)}</p>
                  {totalItemQty > 0 && (
                    <span className="text-[10px] font-bold text-emerald-400">
                      {totalItemQty} in order
                    </span>
                  )}
                </div>
              </div>

              {/* Size & Flavor Customizers */}
              <div className="grid sm:grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-1">
                    Size / Portion
                  </label>
                  <select
                    value={chosenSize.label}
                    onChange={(e) => {
                      const found = item.sizes.find((s) => s.label === e.target.value);
                      if (found) setSelectedSizes((prev) => ({ ...prev, [item.id]: found }));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0D13] border border-white/10 text-xs text-white"
                  >
                    {item.sizes.map((s) => (
                      <option key={s.label} value={s.label}>
                        {s.label} {s.delta > 0 ? `(+$${s.delta.toFixed(2)})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-1">
                    Flavor / Pairing
                  </label>
                  <select
                    value={chosenFlavor}
                    onChange={(e) =>
                      setSelectedFlavors((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0D13] border border-white/10 text-xs text-white"
                  >
                    {item.flavors.map((fl) => (
                      <option key={fl} value={fl}>
                        {fl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {matchingInCart.map((c) => (
                    <div
                      key={c.key}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[11px] text-emerald-200"
                    >
                      <span>
                        {c.size} ({c.flavor})
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustQty(c.key, -1)}
                        className="px-1.5 rounded bg-black/40 hover:bg-black/70 font-bold"
                      >
                        -
                      </button>
                      <span className="font-black">{c.qty}</span>
                      <button
                        type="button"
                        onClick={() => adjustQty(c.key, 1)}
                        className="px-1.5 rounded bg-black/40 hover:bg-black/70 font-bold"
                      >
                        +
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => addSnackItem(item)}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1 transition shrink-0 ml-auto"
                >
                  <Plus className="w-3.5 h-3.5" /> Add to Order
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CustomerPortal = () => {
  const { state, setState, currentUser, setAuthMode, notifyToast, pushUserNotification } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState('HOME'); // HOME | SEARCH | SNACKS | BOOKINGS | NOTIFICATIONS | PROFILE
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [trailerMovie, setTrailerMovie] = useState(null);

  // Booking Flow State
  const [bookingStep, setBookingStep] = useState(null); // null | 'SHOWTIME' | 'SEATS' | 'SUMMARY' | 'PAYMENT' | 'TICKET'
  const [selectedCinemaId, setSelectedCinemaId] = useState(state.cinemas[0]?.id || 'cin-1');
  const [selectedDate, setSelectedDate] = useState(getRelativeDate(0));
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [snackCart, setSnackCart] = useState([]);
  const [snackFulfillment, setSnackFulfillment] = useState('IN_SEAT_DELIVERY');
  const [snackCategoryFilter, setSnackCategoryFilter] = useState('ALL');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('CARD');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [activeTicketBooking, setActiveTicketBooking] = useState(null);

  // Standalone Pre-Order Snacks Tab State
  const [standaloneTargetBookingId, setStandaloneTargetBookingId] = useState('');
  const [standaloneSnackCart, setStandaloneSnackCart] = useState([]);
  const [standaloneFulfillment, setStandaloneFulfillment] = useState('IN_SEAT_DELIVERY');
  const [standaloneSnackCat, setStandaloneSnackCat] = useState('ALL');

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [formatFilter, setFormatFilter] = useState('ALL');

  // Review Form State
  const [reviewRating, setReviewRating] = useState(9);
  const [reviewComment, setReviewComment] = useState('');

  // Bookings Sub-tab
  const [bookingHistoryTab, setBookingHistoryTab] = useState('UPCOMING'); // UPCOMING | PAST | CANCELLED

  const selectedMovie = useMemo(
    () => state.movies.find((m) => m.id === selectedMovieId) || null,
    [state.movies, selectedMovieId]
  );

  const userNotifications = useMemo(
    () => state.notifications.filter((n) => n.userId === currentUser.id),
    [state.notifications, currentUser.id]
  );
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const userBookings = useMemo(
    () => state.bookings.filter((b) => b.userId === currentUser.id),
    [state.bookings, currentUser.id]
  );

  const confirmedUpcomingBookings = useMemo(
    () => userBookings.filter((b) => b.status === 'CONFIRMED'),
    [userBookings]
  );

  useEffect(() => {
    if (confirmedUpcomingBookings.length > 0 && !confirmedUpcomingBookings.some((b) => b.id === standaloneTargetBookingId)) {
      setStandaloneTargetBookingId(confirmedUpcomingBookings[0].id);
    }
  }, [confirmedUpcomingBookings, standaloneTargetBookingId]);

  // Maintenance mode banner check
  if (state.settings.maintenanceMode) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 rounded-3xl bg-[#121622] border border-amber-500/30 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto">
          <Settings className="w-8 h-8 animate-spin" />
        </div>
        <h2 className="text-2xl font-black text-white">Scheduled Platform Maintenance</h2>
        <p className="text-sm text-slate-400">
          NextGen Cinema is currently upgrading its ticketing servers. Switch to the Super Admin portal above to toggle Maintenance Mode off.
        </p>
      </div>
    );
  }

  // Start booking helper
  const startBookingForMovie = (movie) => {
    setSelectedMovieId(movie.id);
    setSelectedDate(getRelativeDate(0));
    const availableCinemas = state.cinemas.filter((c) => c.active);
    if (availableCinemas.length > 0 && !availableCinemas.some((c) => c.id === selectedCinemaId)) {
      setSelectedCinemaId(availableCinemas[0].id);
    }
    setSelectedSeats([]);
    setSnackCart([]);
    setSnackFulfillment('IN_SEAT_DELIVERY');
    setAppliedPromo(null);
    setPromoInput('');
    setBookingStep('SHOWTIME');
  };

  // Compute occupied seats for a given showtime
  const getBookedSeatsForShowtime = (showtimeId) => {
    const confirmed = state.bookings.filter(
      (b) => b.showtimeId === showtimeId && (b.status === 'CONFIRMED' || b.status === 'COMPLETED')
    );
    return confirmed.flatMap((b) => b.seats);
  };

  // Seat tier pricing helper
  const getSeatTierInfo = (rowIdx, screen, basePrice) => {
    if (screen.vipRows.includes(rowIdx)) {
      return { tier: 'VIP Recliner', multiplier: 1.5, price: Math.round(basePrice * 1.5 * 100) / 100, color: 'amber' };
    }
    if (screen.premiumRows.includes(rowIdx)) {
      return { tier: 'Premium', multiplier: 1.2, price: Math.round(basePrice * 1.2 * 100) / 100, color: 'violet' };
    }
    return { tier: 'Standard', multiplier: 1.0, price: basePrice, color: 'slate' };
  };

  // Submit Movie Review
  const handlePostReview = (e) => {
    e.preventDefault();
    if (!selectedMovie || !reviewComment.trim()) return;
    const newRev = {
      id: 'rev-' + Date.now(),
      user: currentUser.name,
      rating: Number(reviewRating),
      comment: reviewComment.trim(),
      date: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      movies: prev.movies.map((m) => {
        if (m.id !== selectedMovie.id) return m;
        const newVotes = m.votes + 1;
        const updatedRating = Math.round(((m.rating * m.votes + Number(reviewRating)) / newVotes) * 10) / 10;
        return {
          ...m,
          rating: updatedRating,
          votes: newVotes,
          reviews: [newRev, ...m.reviews],
        };
      }),
    }));
    setReviewComment('');
    notifyToast('Review Published!', 'Thank you for rating ' + selectedMovie.title);
  };

  // Cancellation policy calculation
  const evaluateCancellationPolicy = (booking) => {
    const showDateTime = new Date(`${booking.date}T${booking.time}:00`);
    const hoursUntilShow = (showDateTime.getTime() - Date.now()) / (1000 * 3600);
    const { freeCancelHours, partialCancelHours, partialRefundPercent } = state.settings;

    if (hoursUntilShow >= freeCancelHours) {
      return {
        allowed: true,
        refundPercent: 100,
        refundAmount: booking.totalPaid,
        reason: `100% Full Refund (Cancelled > ${freeCancelHours}h before showtime)`,
      };
    }
    if (hoursUntilShow >= partialCancelHours) {
      const amt = Math.round(booking.totalPaid * (partialRefundPercent / 100) * 100) / 100;
      return {
        allowed: true,
        refundPercent: partialRefundPercent,
        refundAmount: amt,
        reason: `${partialRefundPercent}% Partial Refund (Cancelled ${partialCancelHours}–${freeCancelHours}h before showtime)`,
      };
    }
    return {
      allowed: false,
      refundPercent: 0,
      refundAmount: 0,
      reason: `Non-refundable within ${partialCancelHours} hour(s) of showtime per cinema rules.`,
    };
  };

  const handleCancelBooking = (booking) => {
    const policy = evaluateCancellationPolicy(booking);
    if (!policy.allowed) {
      notifyToast('Cancellation Restricted', policy.reason, 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === booking.id
          ? {
              ...b,
              status: 'CANCELLED',
              refundAmount: policy.refundAmount,
              cancelReason: policy.reason,
              cancelledAt: new Date().toISOString(),
            }
          : b
      ),
    }));
    pushUserNotification(
      currentUser.id,
      'REFUND',
      `Booking #${booking.id} Cancelled`,
      `Seats ${booking.seats.join(', ')} released. Refund of $${policy.refundAmount.toFixed(2)} initiated.`
    );
    notifyToast('Ticket Cancelled', `Refund of $${policy.refundAmount.toFixed(2)} processed.`);
  };

  // ==========================================================================
  // RENDER BOOKING WIZARD MODAL/VIEW WHEN ACTIVE
  // ==========================================================================
  const renderBookingFlow = () => {
    if (!bookingStep || !selectedMovie) return null;

    const activeCinemas = state.cinemas.filter((c) => c.active);
    const currentCinema = activeCinemas.find((c) => c.id === selectedCinemaId) || activeCinemas[0];
    const dateOptions = [0, 1, 2, 3, 4].map((offset) => getRelativeDate(offset));

    const matchingShowtimes = state.showtimes.filter(
      (s) => s.movieId === selectedMovie.id && s.cinemaId === currentCinema?.id && s.date === selectedDate
    );

    const currentScreen =
      currentCinema?.screens.find((sc) => sc.id === selectedShowtime?.screenId) || currentCinema?.screens[0];

    const bookedSeatIds = selectedShowtime ? getBookedSeatsForShowtime(selectedShowtime.id) : [];

    // Pricing Calculations
    const seatsTotal = selectedSeats.reduce((sum, seatId) => {
      const rowIdx = seatId.charCodeAt(0) - 65;
      const info = getSeatTierInfo(rowIdx, currentScreen, selectedShowtime?.basePrice || 12);
      return sum + info.price;
    }, 0);

    const snacksTotal = Math.round(
      snackCart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0) * 100
    ) / 100;
    const rawSubtotal = seatsTotal + snacksTotal;
    const discountAmount = appliedPromo
      ? Math.round(rawSubtotal * (appliedPromo.discountPercent / 100) * 100) / 100
      : 0;
    const discountedSubtotal = Math.max(0, rawSubtotal - discountAmount);
    const convenienceFee =
      Math.round(discountedSubtotal * (state.settings.convenienceFeePercent / 100) * 100) / 100;
    const taxAmount = Math.round(discountedSubtotal * (state.settings.taxPercent / 100) * 100) / 100;
    const grandTotal = Math.round((discountedSubtotal + convenienceFee + taxAmount) * 100) / 100;

    const handleCompletePayment = () => {
      setIsProcessingPayment(true);
      setTimeout(() => {
        const newBookingId = 'NG-' + Math.floor(10000 + Math.random() * 89999);
        const comboSummary =
          snackCart.length > 0
            ? snackCart.map((s) => `${s.name} (${s.size}) ×${s.qty}`).join(', ')
            : null;
        const newBooking = {
          id: newBookingId,
          userId: currentUser.id,
          userName: currentUser.name,
          movieId: selectedMovie.id,
          cinemaId: currentCinema.id,
          screenId: currentScreen.id,
          showtimeId: selectedShowtime.id,
          date: selectedShowtime.date,
          time: selectedShowtime.time,
          seats: [...selectedSeats].sort(),
          snackItems: [...snackCart],
          snackFulfillment,
          combo: comboSummary,
          subtotal: rawSubtotal,
          discount: discountAmount,
          fees: convenienceFee,
          tax: taxAmount,
          totalPaid: grandTotal,
          paymentMethod:
            paymentMethod === 'CARD'
              ? 'Visa / Mastercard •••• 8842'
              : paymentMethod === 'WALLET'
              ? 'Digital Wallet (eSewa / Apple Pay)'
              : 'Instant UPI / QR Pay',
          status: 'CONFIRMED',
          bookedAt: new Date().toISOString(),
        };

        setState((prev) => ({
          ...prev,
          bookings: [newBooking, ...prev.bookings],
          users: prev.users.map((u) =>
            u.id === currentUser.id ? { ...u, loyaltyPoints: (u.loyaltyPoints || 0) + Math.round(grandTotal * 2) } : u
          ),
        }));

        pushUserNotification(
          currentUser.id,
          'BOOKING',
          `Booking Confirmed: ${selectedMovie.title}`,
          `Ticket #${newBookingId} for ${selectedSeats.join(', ')}${
            snackCart.length > 0 ? ` + ${snackCart.reduce((s, i) => s + i.qty, 0)} pre-ordered snack(s)` : ''
          } on ${formatDisplayDate(selectedShowtime.date)} at ${selectedShowtime.time}.`
        );

        setIsProcessingPayment(false);
        setActiveTicketBooking(newBooking);
        setBookingStep('TICKET');
        notifyToast('Payment Successful!', `NextGen E-Ticket #${newBookingId} generated.`);
      }, 1100);
    };

    return (
      <div className="max-w-4xl mx-auto pb-24">
        {/* Top Wizard Header */}
        <div className="flex items-center justify-between gap-4 mb-6 bg-[#121622] border border-white/10 p-4 rounded-2xl">
          <button
            onClick={() => {
              if (bookingStep === 'SHOWTIME' || bookingStep === 'TICKET') {
                setBookingStep(null);
              } else if (bookingStep === 'SEATS') {
                setBookingStep('SHOWTIME');
              } else if (bookingStep === 'SUMMARY') {
                setBookingStep('SEATS');
              } else if (bookingStep === 'PAYMENT') {
                setBookingStep('SUMMARY');
              }
            }}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-300 hover:text-white px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            {bookingStep === 'TICKET' ? 'Done' : 'Back'}
          </button>
          <div className="text-center">
            <h2 className="text-base sm:text-lg font-extrabold text-white truncate">{selectedMovie.title}</h2>
            <p className="text-xs text-slate-400">
              {bookingStep === 'SHOWTIME' && 'Step 1 of 4 • Select Cinema, Date & Showtime'}
              {bookingStep === 'SEATS' && 'Step 2 of 4 • Interactive Seat Selection'}
              {bookingStep === 'SUMMARY' && 'Step 3 of 4 • Review & Concessions'}
              {bookingStep === 'PAYMENT' && 'Step 4 of 4 • Digital Payment'}
              {bookingStep === 'TICKET' && 'Digital E-Ticket & QR Pass'}
            </p>
          </div>
          <div className="w-16 text-right">
            <span className="text-xs font-bold text-violet-400">{selectedMovie.certificate}</span>
          </div>
        </div>

        {/* STEP 1: SELECT CINEMA, DATE & SHOWTIME */}
        {bookingStep === 'SHOWTIME' && (
          <div className="space-y-6">
            {/* Date Selector */}
            <div className="bg-[#121622] border border-white/10 rounded-2xl p-4">
              <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-violet-400" /> Select Date
              </h3>
              <div className="grid grid-cols-5 gap-2">
                {dateOptions.map((d) => {
                  const active = d === selectedDate;
                  return (
                    <button
                      key={d}
                      onClick={() => setSelectedDate(d)}
                      className={`py-3 px-2 rounded-xl border text-center transition ${
                        active
                          ? 'bg-gradient-to-br from-violet-600 to-indigo-600 border-violet-400 text-white shadow-lg shadow-violet-600/20'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="text-xs font-extrabold">{formatDisplayDate(d)}</div>
                      <div className="text-[10px] opacity-75 mt-0.5">{d.slice(5)}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cinema Selector */}
            <div className="bg-[#121622] border border-white/10 rounded-2xl p-4">
              <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-400" /> Select Nearby Cinema
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {activeCinemas.map((cin) => {
                  const isSelected = cin.id === currentCinema?.id;
                  return (
                    <button
                      key={cin.id}
                      onClick={() => setSelectedCinemaId(cin.id)}
                      className={`p-4 rounded-2xl border text-left transition ${
                        isSelected
                          ? 'bg-violet-500/15 border-violet-500 text-white'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-sm">{cin.name}</h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 shrink-0">
                          {cin.distance}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{cin.address}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {cin.amenities.map((a) => (
                          <span key={a} className="text-[10px] px-2 py-0.5 rounded bg-black/40 text-slate-300">
                            {a}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Showtimes Grid */}
            <div className="bg-[#121622] border border-white/10 rounded-2xl p-4">
              <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" /> Available Showtimes at {currentCinema?.name}
              </h3>
              {matchingShowtimes.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-white/5 border border-dashed border-white/15">
                  <p className="text-sm text-slate-300 font-semibold">No showtimes scheduled for this date.</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Try selecting Today or Tomorrow, or add a showtime in Cinema Admin!
                  </p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-3 gap-3">
                  {matchingShowtimes.map((sh) => {
                    const scr = currentCinema.screens.find((s) => s.id === sh.screenId);
                    const totalCapacity = scr ? scr.rows * scr.cols - scr.blockedSeats.length : 80;
                    const takenCount = getBookedSeatsForShowtime(sh.id).length;
                    const avail = Math.max(0, totalCapacity - takenCount);
                    return (
                      <button
                        key={sh.id}
                        onClick={() => {
                          setSelectedShowtime(sh);
                          setSelectedSeats([]);
                          setBookingStep('SEATS');
                        }}
                        className="p-4 rounded-2xl bg-white/5 hover:bg-violet-600/20 border border-white/10 hover:border-violet-500 transition text-left group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-black text-white group-hover:text-violet-300">
                            {sh.time}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                            {sh.format}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{scr?.name}</p>
                        <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-xs">
                          <span className="text-emerald-400 font-semibold">{avail} seats left</span>
                          <span className="text-white font-bold">From ${sh.basePrice}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: INTERACTIVE CINEMA SEAT LAYOUT */}
        {bookingStep === 'SEATS' && selectedShowtime && currentScreen && (
          <div className="space-y-5">
            <div className="bg-[#121622] border border-white/10 rounded-3xl p-4 sm:p-6">
              {/* Showtime Info Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-white/10 text-xs">
                <div>
                  <span className="font-bold text-white">{currentCinema.name}</span>
                  <span className="text-slate-400"> • {currentScreen.name}</span>
                </div>
                <div className="px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 font-semibold">
                  {formatDisplayDate(selectedShowtime.date)} at {selectedShowtime.time}
                </div>
              </div>

              {/* Curved Theater Screen */}
              <div className="max-w-lg mx-auto mb-8 text-center">
                <div className="h-3 w-full rounded-t-full bg-gradient-to-r from-transparent via-violet-400 to-transparent shadow-[0_12px_30px_rgba(139,92,246,0.55)]" />
                <p className="text-[10px] uppercase tracking-[0.35em] text-slate-400 mt-2 font-semibold">
                  All Eyes This Way • {selectedShowtime.format} Screen
                </p>
              </div>

              {/* Seat Grid */}
              <div className="overflow-x-auto pb-4">
                <div className="min-w-[500px] flex flex-col items-center gap-2">
                  {Array.from({ length: currentScreen.rows }).map((_, rIdx) => {
                    const rowLetter = String.fromCharCode(65 + rIdx);
                    const tierInfo = getSeatTierInfo(rIdx, currentScreen, selectedShowtime.basePrice);
                    return (
                      <div key={rowLetter} className="flex items-center gap-2">
                        <span className="w-5 text-xs font-mono font-bold text-slate-500 text-right">
                          {rowLetter}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {Array.from({ length: currentScreen.cols }).map((__, cIdx) => {
                            const seatId = `${rowLetter}${cIdx + 1}`;
                            const isBlocked = currentScreen.blockedSeats.includes(seatId);
                            const isBooked = bookedSeatIds.includes(seatId);
                            const isSelected = selectedSeats.includes(seatId);
                            const aisleGap = cIdx === Math.floor(currentScreen.cols / 2) ? 'ml-4' : '';

                            let seatClasses =
                              'bg-white/10 hover:bg-white/25 border-white/20 text-slate-200';
                            if (tierInfo.color === 'amber') {
                              seatClasses =
                                'bg-amber-500/15 hover:bg-amber-500/30 border-amber-500/40 text-amber-200';
                            } else if (tierInfo.color === 'violet') {
                              seatClasses =
                                'bg-violet-500/15 hover:bg-violet-500/30 border-violet-500/40 text-violet-200';
                            }

                            if (isBlocked) {
                              seatClasses =
                                'bg-rose-950/40 border-rose-500/20 text-rose-500/40 cursor-not-allowed';
                            } else if (isBooked) {
                              seatClasses =
                                'bg-slate-800/80 border-slate-700 text-slate-600 cursor-not-allowed';
                            } else if (isSelected) {
                              seatClasses =
                                'bg-emerald-500 border-emerald-300 text-slate-950 font-black scale-105 shadow-lg shadow-emerald-500/40';
                            }

                            return (
                              <button
                                key={seatId}
                                disabled={isBlocked || isBooked}
                                onClick={() => {
                                  setSelectedSeats((prev) =>
                                    prev.includes(seatId)
                                      ? prev.filter((id) => id !== seatId)
                                      : prev.length >= 8
                                      ? (notifyToast('Max 8 seats', 'You can book up to 8 seats per order.', 'info'), prev)
                                      : [...prev, seatId]
                                  );
                                }}
                                title={`${seatId} • ${tierInfo.tier} ($${tierInfo.price})`}
                                className={`w-8 h-8 rounded-t-lg rounded-b-sm border text-[10px] font-semibold transition-all flex items-center justify-center ${aisleGap} ${seatClasses}`}
                              >
                                {isBlocked ? '✕' : cIdx + 1}
                              </button>
                            );
                          })}
                        </div>
                        <span className="w-5 text-xs font-mono font-bold text-slate-500">
                          {rowLetter}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Legend */}
              <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-300">
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-white/10 border border-white/20" /> Standard (${selectedShowtime.basePrice})
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-violet-500/20 border border-violet-500/40" /> Premium (${(selectedShowtime.basePrice * 1.2).toFixed(2)})
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-amber-500/20 border border-amber-500/40" /> VIP Recliner (${(selectedShowtime.basePrice * 1.5).toFixed(2)})
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-emerald-500" /> Selected
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-slate-800 border border-slate-700" /> Booked
                </div>
              </div>
            </div>

            {/* Bottom Selection Checkout Bar */}
            <div className="bg-[#161B2B] border border-violet-500/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-xl">
              <div>
                <p className="text-xs text-slate-400">
                  Selected Seats ({selectedSeats.length}):{' '}
                  <span className="text-white font-bold">
                    {selectedSeats.length > 0 ? [...selectedSeats].sort().join(', ') : 'None'}
                  </span>
                </p>
                <p className="text-xl font-black text-white mt-0.5">${seatsTotal.toFixed(2)}</p>
              </div>
              <button
                disabled={selectedSeats.length === 0}
                onClick={() => setBookingStep('SUMMARY')}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-rose-600 hover:from-violet-500 hover:to-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg transition"
              >
                Continue to Snacks & Summary
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: BOOKING SUMMARY, PRE-ORDER SNACKS & PROMO CODE */}
        {bookingStep === 'SUMMARY' && (
          <div className="grid md:grid-cols-5 gap-6">
            <div className="md:col-span-3 space-y-5">
              {/* Pre-Order Snacks & Beverages Configurator */}
              <div className="bg-[#121622] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    <Popcorn className="w-4 h-4 text-amber-400" /> Pre-Order Snacks & Beverages
                  </h3>
                  <span className="text-[11px] text-amber-300 font-semibold">
                    Skip lobby lines!
                  </span>
                </div>
                <SnackConfiguratorList
                  cart={snackCart}
                  onUpdateCart={setSnackCart}
                  fulfillment={snackFulfillment}
                  onChangeFulfillment={setSnackFulfillment}
                  categoryFilter={snackCategoryFilter}
                  onChangeCategory={setSnackCategoryFilter}
                />
              </div>

              {/* Promo Code */}
              <div className="bg-[#121622] border border-white/10 rounded-2xl p-5">
                <h3 className="font-bold text-white text-sm mb-2">Apply Promo Code</h3>
                <p className="text-xs text-slate-400 mb-3">
                  Try <code className="text-violet-300 font-bold">NEXTGEN20</code>,{' '}
                  <code className="text-violet-300 font-bold">IMAX15</code>, or{' '}
                  <code className="text-amber-300 font-bold">SNACK10</code>
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="Enter promo code"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm uppercase"
                  />
                  <button
                    onClick={() => {
                      const found = state.settings.promoCodes[promoInput.trim()];
                      if (found) {
                        setAppliedPromo({ code: promoInput.trim(), ...found });
                        notifyToast('Promo Applied!', found.label);
                      } else {
                        notifyToast('Invalid Promo Code', 'Try NEXTGEN20 for 20% off.', 'error');
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-bold"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>

            {/* Price Breakdown Card */}
            <div className="md:col-span-2 bg-[#121622] border border-white/10 rounded-2xl p-5 flex flex-col justify-between h-fit sticky top-20">
              <div className="space-y-3 text-xs">
                <h3 className="font-extrabold text-white text-base border-b border-white/10 pb-3">
                  Order Breakdown
                </h3>
                <div className="flex justify-between text-slate-300">
                  <span>Movie</span>
                  <span className="font-bold text-white text-right">{selectedMovie.title}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Showtime</span>
                  <span className="text-white">{formatDisplayDate(selectedShowtime.date)}, {selectedShowtime.time}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Seats ({selectedSeats.length})</span>
                  <span className="font-bold text-emerald-400">{[...selectedSeats].sort().join(', ')}</span>
                </div>
                <div className="border-t border-white/10 pt-2.5 flex justify-between text-slate-300">
                  <span>Tickets Subtotal</span>
                  <span>${seatsTotal.toFixed(2)}</span>
                </div>
                {snackCart.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-amber-300 font-semibold">
                      <span>
                        Pre-Ordered Snacks ({snackFulfillment === 'IN_SEAT_DELIVERY' ? 'In-Seat' : 'Pickup'})
                      </span>
                      <span>${snacksTotal.toFixed(2)}</span>
                    </div>
                    {snackCart.map((item) => (
                      <div key={item.key} className="flex justify-between text-[11px] text-slate-400 pl-2">
                        <span className="truncate pr-2">
                          {item.qty}× {item.name} ({item.size})
                        </span>
                        <span>${(item.unitPrice * item.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                )}
                {appliedPromo && (
                  <div className="flex justify-between text-emerald-400 font-semibold">
                    <span>Promo ({appliedPromo.code})</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-400">
                  <span>Convenience Fee ({state.settings.convenienceFeePercent}%)</span>
                  <span>${convenienceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>VAT / Tax ({state.settings.taxPercent}%)</span>
                  <span>${taxAmount.toFixed(2)}</span>
                </div>
                <div className="border-t border-white/15 pt-3 flex justify-between text-base font-black text-white">
                  <span>Total Payable</span>
                  <span className="text-violet-400">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => setBookingStep('PAYMENT')}
                className="mt-6 w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-rose-600 hover:from-violet-500 hover:to-rose-500 text-white font-bold text-sm shadow-lg"
              >
                Proceed to Payment (${grandTotal.toFixed(2)})
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: DIGITAL PAYMENT */}
        {bookingStep === 'PAYMENT' && (
          <div className="max-w-lg mx-auto bg-[#121622] border border-white/10 rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white">Digital Checkout</h3>
              <span className="text-lg font-black text-emerald-400">${grandTotal.toFixed(2)}</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'CARD', label: 'Card', icon: CreditCard },
                { id: 'WALLET', label: 'eSewa / Wallet', icon: Wallet },
                { id: 'UPI', label: 'QR / UPI', icon: QrCode },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id)}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-violet-600/20 border-violet-500 text-white'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {m.label}
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'CARD' && (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-700 to-rose-700 text-white shadow-lg">
                  <div className="flex justify-between text-xs opacity-80">
                    <span>NEXTGEN CINEMA PLATINUM</span>
                    <span>VISA</span>
                  </div>
                  <p className="font-mono text-base tracking-widest mt-5">4532 •••• •••• 8842</p>
                  <div className="flex justify-between text-xs mt-4">
                    <span>{currentUser.name.toUpperCase()}</span>
                    <span>09/29</span>
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'WALLET' && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 space-y-1">
                <p className="font-bold text-sm text-emerald-300">Instant Digital Wallet Linked</p>
                <p>Account: {currentUser.phone} • Balance: $420.00 Available</p>
              </div>
            )}

            {paymentMethod === 'UPI' && (
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center space-y-2">
                <ScannableQRCode value={`PAY-${grandTotal}`} size={110} />
                <p className="text-xs text-slate-400">Scan or tap Confirm below to simulate instant QR authorization</p>
              </div>
            )}

            <button
              disabled={isProcessingPayment}
              onClick={handleCompletePayment}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-sm shadow-lg flex items-center justify-center gap-2 transition"
            >
              {isProcessingPayment ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Authorizing Payment...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" /> Pay ${grandTotal.toFixed(2)} & Generate QR Ticket
                </>
              )}
            </button>
          </div>
        )}

        {/* STEP 5: DIGITAL E-TICKET WITH QR CODE */}
        {bookingStep === 'TICKET' && activeTicketBooking && (
          <DigitalTicketCard
            booking={activeTicketBooking}
            onClose={() => {
              setBookingStep(null);
              setActiveTab('BOOKINGS');
            }}
          />
        )}
      </div>
    );
  };

  // ==========================================================================
  // DIGITAL TICKET CARD COMPONENT
  // ==========================================================================
  const DigitalTicketCard = ({ booking, onClose }) => {
    const movie = state.movies.find((m) => m.id === booking.movieId);
    const cinema = state.cinemas.find((c) => c.id === booking.cinemaId);
    const screen = cinema?.screens.find((s) => s.id === booking.screenId);

    return (
      <div className="max-w-md mx-auto bg-[#121622] border border-white/15 rounded-3xl overflow-hidden shadow-2xl">
        <div className={`p-6 bg-gradient-to-r ${movie?.gradient || 'from-violet-700 to-indigo-900'} text-white`}>
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-black/40">
              {booking.status} E-TICKET
            </span>
            <span className="font-mono text-xs font-bold">#{booking.id}</span>
          </div>
          <h3 className="text-2xl font-black mt-3">{movie?.title}</h3>
          <p className="text-xs text-white/80 mt-1">{cinema?.name}</p>
        </div>

        <div className="p-6 space-y-5 relative">
          {/* Ticket Punch Cutouts */}
          <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-[#0B0D13]" />
          <div className="absolute -right-3 top-0 w-6 h-6 rounded-full bg-[#0B0D13]" />

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-slate-400">Date & Time</p>
              <p className="font-bold text-white text-sm mt-0.5">
                {formatDisplayDate(booking.date)} • {booking.time}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Seats ({booking.seats.length})</p>
              <p className="font-bold text-emerald-400 text-sm mt-0.5">
                {booking.seats.join(', ')}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Auditorium</p>
              <p className="font-bold text-white mt-0.5">{screen?.name || 'Main Hall'}</p>
            </div>
            <div>
              <p className="text-slate-400">Total Paid</p>
              <p className="font-bold text-violet-300 mt-0.5">
                ${booking.totalPaid.toFixed(2)} ({booking.paymentMethod})
              </p>
            </div>
          </div>

          {(booking.snackItems?.length > 0 || booking.combo) && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 space-y-1.5">
              <div className="flex items-center justify-between font-bold text-amber-300">
                <span className="flex items-center gap-1.5">
                  <Popcorn className="w-4 h-4 text-amber-400 shrink-0" /> Pre-Ordered Snacks
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-[10px] uppercase">
                  {booking.snackFulfillment === 'IN_SEAT_DELIVERY' ? 'In-Seat Delivery' : 'Express Pickup'}
                </span>
              </div>
              {booking.snackItems?.length > 0 ? (
                <ul className="space-y-1 text-[11px] text-amber-100/90 pl-5 list-disc">
                  {booking.snackItems.map((s, idx) => (
                    <li key={idx}>
                      {s.qty}× {s.name} ({s.size} • {s.flavor})
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{booking.combo}</p>
              )}
            </div>
          )}

          <div className="pt-4 border-t border-dashed border-white/15 flex flex-col items-center text-center">
            <ScannableQRCode value={`${booking.id}|${booking.seats.join('-')}`} size={150} />
            <p className="text-[11px] text-slate-400 mt-3">
              Scan this QR code at the theater gate & Express Snack Bar.
            </p>
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={() => notifyToast('Ticket Saved', `NextGen Pass #${booking.id} saved for offline access.`)}
              className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" /> Save Pass
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold"
              >
                Done
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // MOVIE DETAILS VIEW
  // ==========================================================================
  const renderMovieDetails = () => {
    if (!selectedMovie) return null;
    return (
      <div className="max-w-5xl mx-auto pb-24 space-y-6">
        <button
          onClick={() => setSelectedMovieId(null)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Movies
        </button>

        <div className={`relative rounded-3xl overflow-hidden bg-gradient-to-br ${selectedMovie.gradient} border border-white/15 p-6 sm:p-10`}>
          <div className="grid md:grid-cols-3 gap-6 items-end">
            <MoviePosterArt movie={selectedMovie} className="h-72 rounded-2xl shadow-2xl border border-white/20" />
            <div className="md:col-span-2 space-y-4 text-white">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-black/50 backdrop-blur-md">
                  {selectedMovie.status === 'NOW_SHOWING' ? '🎥 Now Showing' : '🔜 Coming Soon'}
                </span>
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500/25 text-amber-300 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {selectedMovie.rating.toFixed(1)}/10 ({selectedMovie.votes.toLocaleString()} votes)
                </span>
                <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white/10">
                  {selectedMovie.duration} • {selectedMovie.language}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{selectedMovie.title}</h1>
              <p className="text-sm text-white/85 leading-relaxed">{selectedMovie.synopsis}</p>

              <div className="flex flex-wrap gap-2">
                {selectedMovie.genres.map((g) => (
                  <span key={g} className="px-3 py-1 rounded-full text-xs font-semibold bg-white/15">
                    {g}
                  </span>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                {selectedMovie.status === 'NOW_SHOWING' && (
                  <button
                    onClick={() => startBookingForMovie(selectedMovie)}
                    className="px-6 py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-black text-sm shadow-xl flex items-center gap-2 transition"
                  >
                    <Ticket className="w-4 h-4" /> Book Tickets
                  </button>
                )}
                <button
                  onClick={() => setTrailerMovie(selectedMovie)}
                  className="px-5 py-3 rounded-xl bg-black/50 hover:bg-black/70 border border-white/20 text-white font-bold text-sm flex items-center gap-2 transition"
                >
                  <Play className="w-4 h-4 fill-white" /> Watch Trailer
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Cast & Crew + Reviews */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-[#121622] border border-white/10 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-white text-sm">Cast & Production</h3>
            <div className="text-xs space-y-2">
              <div>
                <span className="text-slate-400 block">Director</span>
                <span className="text-white font-semibold">{selectedMovie.director}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Starring</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {selectedMovie.cast.map((actor) => (
                    <span key={actor} className="px-2.5 py-1 rounded-lg bg-white/5 text-slate-200">
                      {actor}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-slate-400 block">Available Formats</span>
                <span className="text-violet-300 font-semibold">{selectedMovie.formats.join(' • ')}</span>
              </div>
            </div>
          </div>

          {/* Interactive Rate & Review Section */}
          <div className="md:col-span-2 bg-[#121622] border border-white/10 rounded-2xl p-5 space-y-5">
            <h3 className="font-bold text-white text-sm">Audience Ratings & Reviews</h3>

            <form onSubmit={handlePostReview} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">Rate this movie (1–10):</span>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(e.target.value)}
                    className="accent-amber-400"
                  />
                  <span className="text-sm font-black text-amber-400 w-8">{reviewRating}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your thoughts on the story, visuals, or sound..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold"
                >
                  Post
                </button>
              </div>
            </form>

            <div className="space-y-3">
              {selectedMovie.reviews.length === 0 ? (
                <p className="text-xs text-slate-400">No reviews yet. Be the first to review!</p>
              ) : (
                selectedMovie.reviews.map((rev) => (
                  <div key={rev.id} className="p-3.5 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{rev.user}</span>
                      <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-400" /> {rev.rating}/10
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1.5">{rev.comment}</p>
                    <p className="text-[10px] text-slate-500 mt-1">{rev.date}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // MAIN CUSTOMER TABS (HOME, SEARCH, BOOKINGS, NOTIFICATIONS, PROFILE)
  // ==========================================================================
  const featuredMovie = state.movies.find((m) => m.status === 'NOW_SHOWING') || state.movies[0];
  const nowShowingMovies = state.movies.filter((m) => m.status === 'NOW_SHOWING');
  const comingSoonMovies = state.movies.filter((m) => m.status === 'COMING_SOON');
  const popularMovies = state.movies.filter((m) => m.popular);
  const recommendedMovies = state.movies.filter((m) => m.recommended);

  const allGenres = ['ALL', ...Array.from(new Set(state.movies.flatMap((m) => m.genres)))];
  const filteredMovies = state.movies.filter((m) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.director.toLowerCase().includes(q) ||
      m.cast.some((c) => c.toLowerCase().includes(q));
    const matchesGenre = genreFilter === 'ALL' || m.genres.includes(genreFilter);
    const matchesStatus = statusFilter === 'ALL' || m.status === statusFilter;
    const matchesFormat = formatFilter === 'ALL' || m.formats.includes(formatFilter);
    return matchesSearch && matchesGenre && matchesStatus && matchesFormat;
  });

  const MovieSectionRow = ({ title, icon: Icon, movies, accentColor = 'text-violet-400' }) => (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
          <Icon className={`w-5 h-5 ${accentColor}`} /> {title}
        </h2>
        <button
          onClick={() => {
            setSelectedMovieId(null);
            setActiveTab('SEARCH');
          }}
          className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-0.5"
        >
          See All <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {movies.map((m) => (
          <div
            key={m.id}
            className="group bg-[#121622] border border-white/10 hover:border-violet-500/40 rounded-2xl overflow-hidden flex flex-col transition-all hover:-translate-y-1 shadow-lg"
          >
            <div onClick={() => setSelectedMovieId(m.id)} className="cursor-pointer">
              <MoviePosterArt movie={m} className="h-48 sm:h-56" />
            </div>
            <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
              <div onClick={() => setSelectedMovieId(m.id)} className="cursor-pointer">
                <h3 className="font-bold text-white text-sm truncate group-hover:text-violet-300 transition">
                  {m.title}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {m.duration} • {m.language}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {m.status === 'NOW_SHOWING' ? (
                  <button
                    onClick={() => startBookingForMovie(m)}
                    className="flex-1 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition"
                  >
                    Book
                  </button>
                ) : (
                  <button
                    onClick={() => setSelectedMovieId(m.id)}
                    className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-bold transition"
                  >
                    Details
                  </button>
                )}
                <button
                  onClick={() => setTrailerMovie(m)}
                  title="Watch Trailer"
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 transition"
                >
                  <Play className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="min-h-screen pb-24">
      {/* Desktop / Top Navigation Sub-bar for Customer */}
      <div className="max-w-6xl mx-auto px-4 pt-4 pb-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div
            onClick={() => {
              setBookingStep(null);
              setSelectedMovieId(null);
              setActiveTab('HOME');
            }}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-rose-600 flex items-center justify-center shadow-lg">
              <Film className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-black text-lg text-white tracking-tight">NextGen Cinema</span>
              <span className="hidden lg:inline-block ml-2 text-xs text-slate-400">
                • Movie Ticket Booking
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 bg-[#121622] p-1.5 rounded-2xl border border-white/10">
            {[
              { id: 'HOME', label: 'Home', icon: Film },
              { id: 'SEARCH', label: 'Explore', icon: Search },
              { id: 'SNACKS', label: 'Pre-Order Snacks', icon: Popcorn },
              { id: 'BOOKINGS', label: 'My Tickets', icon: Ticket },
              { id: 'NOTIFICATIONS', label: 'Alerts', icon: Bell, badge: unreadCount },
              { id: 'PROFILE', label: 'Profile', icon: User },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id && !bookingStep && !selectedMovieId;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setBookingStep(null);
                    setSelectedMovieId(null);
                    setActiveTab(item.id);
                  }}
                  className={`relative px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                    active ? 'bg-violet-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                  {item.badge > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            onClick={() => setAuthMode('LOGIN')}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 flex items-center gap-2"
          >
            <User className="w-3.5 h-3.5 text-violet-400" />
            <span className="truncate max-w-[110px]">{currentUser.name.split(' ')[0]}</span>
          </button>
        </div>

        {/* Active View Switcher */}
        {bookingStep ? (
          renderBookingFlow()
        ) : selectedMovieId ? (
          renderMovieDetails()
        ) : (
          <>
            {/* HOME SCREEN */}
            {activeTab === 'HOME' && (
              <div className="space-y-8">
                {/* Hero Banner */}
                {featuredMovie && (
                  <div
                    className={`relative rounded-3xl overflow-hidden bg-gradient-to-r ${featuredMovie.gradient} border border-white/15 p-6 sm:p-10 shadow-2xl`}
                  >
                    <div className="max-w-xl space-y-4 relative z-10">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-xs font-bold text-amber-300">
                        <Sparkles className="w-3.5 h-3.5" /> FEATURED IMAX PREMIERE
                      </div>
                      <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-none">
                        {featuredMovie.title}
                      </h1>
                      <p className="text-xs sm:text-sm text-white/85 line-clamp-2">
                        {featuredMovie.synopsis}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          onClick={() => startBookingForMovie(featuredMovie)}
                          className="px-6 py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-black text-xs sm:text-sm shadow-xl flex items-center gap-2 transition"
                        >
                          <Ticket className="w-4 h-4" /> Book Tickets
                        </button>
                        <button
                          onClick={() => setActiveTab('SNACKS')}
                          className="px-5 py-3 rounded-xl bg-amber-500/25 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 font-bold text-xs sm:text-sm flex items-center gap-2 transition"
                        >
                          <Popcorn className="w-4 h-4 text-amber-300" /> Pre-Order Snacks
                        </button>
                        <button
                          onClick={() => setTrailerMovie(featuredMovie)}
                          className="px-5 py-3 rounded-xl bg-black/45 hover:bg-black/65 border border-white/20 text-white font-bold text-xs sm:text-sm flex items-center gap-2 transition"
                        >
                          <Play className="w-4 h-4 fill-white" /> Watch Trailer
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <MovieSectionRow
                  title="Now Showing"
                  icon={Film}
                  movies={nowShowingMovies}
                  accentColor="text-violet-400"
                />
                <MovieSectionRow
                  title="Popular This Week"
                  icon={Flame}
                  movies={popularMovies}
                  accentColor="text-rose-400"
                />
                <MovieSectionRow
                  title="Recommended For You"
                  icon={Compass}
                  movies={recommendedMovies}
                  accentColor="text-emerald-400"
                />
                <MovieSectionRow
                  title="Coming Soon"
                  icon={Calendar}
                  movies={comingSoonMovies}
                  accentColor="text-amber-400"
                />
              </div>
            )}

            {/* STANDALONE PRE-ORDER SNACKS HUB */}
            {activeTab === 'SNACKS' && (
              <div className="max-w-5xl mx-auto space-y-6">
                <div className="bg-gradient-to-r from-amber-600/20 via-orange-900/20 to-[#121622] border border-amber-500/30 rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-500/20 text-amber-300">
                      NextGen Gourmet Concessions
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
                      Pre-Order Cinema Snacks & Drinks
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">
                      Attach fresh popcorn, loaded nachos & chilled drinks directly to your upcoming ticket QR pass.
                    </p>
                  </div>
                  <Popcorn className="w-12 h-12 text-amber-400 hidden sm:block" />
                </div>

                {confirmedUpcomingBookings.length === 0 ? (
                  <div className="bg-[#121622] border border-white/10 rounded-3xl p-8 text-center space-y-3">
                    <p className="text-base font-bold text-white">No Upcoming Confirmed Tickets Found</p>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      Book a movie ticket first (you can also pre-order snacks right inside the ticket checkout), or switch to Aarav Sharma's account to test attaching snacks to booking #NG-89421.
                    </p>
                    <button
                      onClick={() => setActiveTab('HOME')}
                      className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold"
                    >
                      Browse Now Showing Movies
                    </button>
                  </div>
                ) : (
                  <div className="grid lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3 space-y-4">
                      {/* Select Upcoming Ticket to Attach Snacks To */}
                      <div className="bg-[#121622] border border-white/10 rounded-2xl p-4">
                        <label className="text-xs font-bold text-slate-300 block mb-2">
                          1. Select Your Upcoming Ticket Pass
                        </label>
                        <select
                          value={standaloneTargetBookingId}
                          onChange={(e) => setStandaloneTargetBookingId(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D13] border border-white/15 text-xs font-bold text-white"
                        >
                          {confirmedUpcomingBookings.map((b) => {
                            const mov = state.movies.find((m) => m.id === b.movieId);
                            const cin = state.cinemas.find((c) => c.id === b.cinemaId);
                            return (
                              <option key={b.id} value={b.id}>
                                #{b.id} • {mov?.title} ({formatDisplayDate(b.date)} {b.time}) — Seats: {b.seats.join(', ')} @ {cin?.name}
                              </option>
                            );
                          })}
                        </select>
                      </div>

                      <div className="bg-[#121622] border border-white/10 rounded-2xl p-5">
                        <h3 className="font-bold text-white text-sm mb-3">
                          2. Customize Your Concessions Order
                        </h3>
                        <SnackConfiguratorList
                          cart={standaloneSnackCart}
                          onUpdateCart={setStandaloneSnackCart}
                          fulfillment={standaloneFulfillment}
                          onChangeFulfillment={setStandaloneFulfillment}
                          categoryFilter={standaloneSnackCat}
                          onChangeCategory={setStandaloneSnackCat}
                        />
                      </div>
                    </div>

                    {/* Standalone Snack Checkout Summary */}
                    <div className="lg:col-span-2 bg-[#121622] border border-white/10 rounded-2xl p-5 h-fit sticky top-20 space-y-4">
                      <h3 className="font-extrabold text-white text-base border-b border-white/10 pb-3">
                        Snack Order Summary
                      </h3>
                      {standaloneSnackCart.length === 0 ? (
                        <p className="text-xs text-slate-400 py-6 text-center">
                          Add items from the gourmet menu on the left to build your pre-order.
                        </p>
                      ) : (
                        <>
                          <div className="space-y-2 text-xs">
                            {standaloneSnackCart.map((item) => (
                              <div key={item.key} className="flex justify-between text-slate-300">
                                <span>
                                  {item.qty}× {item.name} ({item.size})
                                </span>
                                <span className="font-bold text-white">
                                  ${(item.unitPrice * item.qty).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                          {(() => {
                            const sub = standaloneSnackCart.reduce(
                              (s, i) => s + i.unitPrice * i.qty,
                              0
                            );
                            const tax = Math.round(sub * (state.settings.taxPercent / 100) * 100) / 100;
                            const total = Math.round((sub + tax) * 100) / 100;
                            return (
                              <div className="border-t border-white/10 pt-3 space-y-2 text-xs">
                                <div className="flex justify-between text-slate-400">
                                  <span>Snacks Subtotal</span>
                                  <span>${sub.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-slate-400">
                                  <span>Tax ({state.settings.taxPercent}%)</span>
                                  <span>${tax.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-base font-black text-white pt-2 border-t border-white/10">
                                  <span>Total Payable</span>
                                  <span className="text-amber-400">${total.toFixed(2)}</span>
                                </div>
                                <button
                                  onClick={() => {
                                    const target = confirmedUpcomingBookings.find(
                                      (b) => b.id === standaloneTargetBookingId
                                    );
                                    if (!target) return;
                                    const mergedSnacks = [
                                      ...(target.snackItems || []),
                                      ...standaloneSnackCart,
                                    ];
                                    const updatedCombo = mergedSnacks
                                      .map((s) => `${s.name} (${s.size}) ×${s.qty}`)
                                      .join(', ');
                                    setState((prev) => ({
                                      ...prev,
                                      bookings: prev.bookings.map((b) =>
                                        b.id === target.id
                                          ? {
                                              ...b,
                                              snackItems: mergedSnacks,
                                              snackFulfillment: standaloneFulfillment,
                                              combo: updatedCombo,
                                              totalPaid:
                                                Math.round((b.totalPaid + total) * 100) / 100,
                                            }
                                          : b
                                      ),
                                    }));
                                    pushUserNotification(
                                      currentUser.id,
                                      'SNACKS',
                                      `Snacks Added to Ticket #${target.id}`,
                                      `${standaloneSnackCart.reduce(
                                        (s, i) => s + i.qty,
                                        0
                                      )} item(s) scheduled for ${
                                        standaloneFulfillment === 'IN_SEAT_DELIVERY'
                                          ? 'In-Seat Delivery'
                                          : 'Express Counter Pickup'
                                      }.`
                                    );
                                    setStandaloneSnackCart([]);
                                    notifyToast(
                                      'Snacks Pre-Ordered!',
                                      `Added to Digital QR Pass #${target.id}.`
                                    );
                                    setActiveTab('BOOKINGS');
                                  }}
                                  className="mt-3 w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-black text-xs shadow-lg transition"
                                >
                                  Pay ${total.toFixed(2)} & Attach to QR Ticket
                                </button>
                              </div>
                            );
                          })()}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* SEARCH & FILTER SCREEN */}
            {activeTab === 'SEARCH' && (
              <div className="space-y-6">
                <div className="bg-[#121622] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search movies, actors, directors..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B0D13] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 items-center">
                    <span className="text-xs text-slate-400 font-semibold mr-1">Genre:</span>
                    {allGenres.map((g) => (
                      <button
                        key={g}
                        onClick={() => setGenreFilter(g)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                          genreFilter === g
                            ? 'bg-violet-600 text-white'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-slate-200"
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="NOW_SHOWING">Now Showing</option>
                      <option value="COMING_SOON">Coming Soon</option>
                    </select>
                    <select
                      value={formatFilter}
                      onChange={(e) => setFormatFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-slate-200"
                    >
                      <option value="ALL">All Formats</option>
                      <option value="IMAX 2D">IMAX 2D</option>
                      <option value="IMAX 3D">IMAX 3D</option>
                      <option value="Dolby Atmos">Dolby Atmos</option>
                      <option value="Standard">Standard</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {filteredMovies.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => setSelectedMovieId(m.id)}
                      className="cursor-pointer bg-[#121622] border border-white/10 hover:border-violet-500/40 rounded-2xl overflow-hidden transition"
                    >
                      <MoviePosterArt movie={m} className="h-48" />
                      <div className="p-3.5">
                        <h3 className="font-bold text-white text-sm truncate">{m.title}</h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">{m.formats.join(' • ')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MY BOOKINGS & CANCELLATIONS */}
            {activeTab === 'BOOKINGS' && (
              <div className="max-w-3xl mx-auto space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-black text-white">My Tickets & Booking History</h2>
                  <div className="flex gap-1 bg-[#121622] p-1 rounded-xl border border-white/10 text-xs">
                    {['UPCOMING', 'PAST', 'CANCELLED'].map((t) => (
                      <button
                        key={t}
                        onClick={() => setBookingHistoryTab(t)}
                        className={`px-3 py-1.5 rounded-lg font-bold transition ${
                          bookingHistoryTab === t ? 'bg-violet-600 text-white' : 'text-slate-400'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {activeTicketBooking && (
                  <div className="mb-6">
                    <DigitalTicketCard
                      booking={activeTicketBooking}
                      onClose={() => setActiveTicketBooking(null)}
                    />
                  </div>
                )}

                <div className="space-y-3">
                  {userBookings
                    .filter((b) => {
                      if (bookingHistoryTab === 'UPCOMING') return b.status === 'CONFIRMED';
                      if (bookingHistoryTab === 'PAST') return b.status === 'COMPLETED';
                      return b.status === 'CANCELLED';
                    })
                    .map((b) => {
                      const mov = state.movies.find((m) => m.id === b.movieId);
                      const cin = state.cinemas.find((c) => c.id === b.cinemaId);
                      const policy = evaluateCancellationPolicy(b);
                      return (
                        <div
                          key={b.id}
                          className="bg-[#121622] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-violet-400">#{b.id}</span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  b.status === 'CONFIRMED'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : b.status === 'CANCELLED'
                                    ? 'bg-rose-500/20 text-rose-300'
                                    : 'bg-slate-700 text-slate-300'
                                }`}
                              >
                                {b.status}
                              </span>
                            </div>
                            <h3 className="font-extrabold text-white text-base">{mov?.title}</h3>
                            <p className="text-xs text-slate-400">
                              {cin?.name} • {formatDisplayDate(b.date)} at {b.time}
                            </p>
                            <p className="text-xs text-slate-300">
                              Seats: <span className="font-bold text-emerald-400">{b.seats.join(', ')}</span> • Paid:{' '}
                              <span className="font-bold">${b.totalPaid.toFixed(2)}</span>
                            </p>
                            {(b.snackItems?.length > 0 || b.combo) && (
                              <p className="text-xs text-amber-300 flex items-center gap-1.5">
                                <Popcorn className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  {b.snackItems?.length > 0
                                    ? b.snackItems.map((s) => `${s.qty}× ${s.name}`).join(', ')
                                    : b.combo}{' '}
                                  ({b.snackFulfillment === 'IN_SEAT_DELIVERY' ? 'In-Seat' : 'Pickup'})
                                </span>
                              </p>
                            )}
                            {b.status === 'CANCELLED' && (
                              <p className="text-[11px] text-rose-300">
                                Refunded: ${b.refundAmount?.toFixed(2)} ({b.cancelReason})
                              </p>
                            )}
                          </div>

                          {b.status === 'CONFIRMED' && (
                            <div className="flex sm:flex-col gap-2 shrink-0">
                              <button
                                onClick={() => setActiveTicketBooking(b)}
                                className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                              >
                                <QrCode className="w-3.5 h-3.5" /> View QR
                              </button>
                              <button
                                onClick={() => {
                                  setStandaloneTargetBookingId(b.id);
                                  setActiveTab('SNACKS');
                                }}
                                className="px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5"
                              >
                                <Popcorn className="w-3.5 h-3.5" /> Add Snacks
                              </button>
                              <button
                                onClick={() => handleCancelBooking(b)}
                                title={policy.reason}
                                className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-bold"
                              >
                                Cancel ({policy.refundPercent}% Refund)
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* NOTIFICATIONS SCREEN */}
            {activeTab === 'NOTIFICATIONS' && (
              <div className="max-w-2xl mx-auto space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-black text-white">Notifications & Showtime Reminders</h2>
                  <button
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        notifications: prev.notifications.map((n) =>
                          n.userId === currentUser.id ? { ...n, read: true } : n
                        ),
                      }))
                    }
                    className="text-xs font-semibold text-violet-400 hover:underline"
                  >
                    Mark all as read
                  </button>
                </div>
                {userNotifications.length === 0 ? (
                  <p className="text-sm text-slate-400">No notifications yet.</p>
                ) : (
                  userNotifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          notifications: prev.notifications.map((item) =>
                            item.id === n.id ? { ...item, read: true } : item
                          ),
                        }))
                      }
                      className={`p-4 rounded-2xl border cursor-pointer transition ${
                        n.read
                          ? 'bg-[#121622]/70 border-white/5 text-slate-400'
                          : 'bg-[#161B2B] border-violet-500/40 text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-violet-400">
                          {n.type}
                        </span>
                        <span className="text-[11px] text-slate-500">{n.time}</span>
                      </div>
                      <h4 className="font-bold text-sm mt-1">{n.title}</h4>
                      <p className="text-xs opacity-85 mt-1">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* PROFILE SCREEN */}
            {activeTab === 'PROFILE' && (
              <div className="max-w-xl mx-auto bg-[#121622] border border-white/10 rounded-3xl p-6 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-rose-600 flex items-center justify-center text-2xl font-black text-white">
                    {currentUser.name[0]}
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white">{currentUser.name}</h2>
                    <p className="text-xs text-slate-400">{currentUser.email} • {currentUser.phone}</p>
                    <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300">
                      NextGen Cinema Gold • {currentUser.loyaltyPoints || 150} Loyalty Pts
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-4 rounded-2xl bg-white/5">
                    <p className="text-2xl font-black text-white">{userBookings.length}</p>
                    <p className="text-xs text-slate-400">Total Bookings</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/5">
                    <p className="text-2xl font-black text-emerald-400">
                      ${userBookings.filter((b) => b.status !== 'CANCELLED').reduce((s, b) => s + b.totalPaid, 0).toFixed(0)}
                    </p>
                    <p className="text-xs text-slate-400">Total Spent</p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300 space-y-1">
                  <p className="font-bold text-white">Active Cancellation Policy</p>
                  <p>• 100% refund if cancelled {state.settings.freeCancelHours}+ hours before showtime.</p>
                  <p>• {state.settings.partialRefundPercent}% refund if cancelled {state.settings.partialCancelHours}–{state.settings.freeCancelHours} hours prior.</p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setAuthMode('LOGIN')}
                    className="flex-1 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-4 h-4" /> Switch Account
                  </button>
                  <button
                    onClick={() => setAuthMode('REGISTER')}
                    className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" /> Register New
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Mobile Bottom App Navigation Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0E111A]/95 backdrop-blur-xl border-t border-white/10 flex justify-around py-2 px-1">
        {[
          { id: 'HOME', label: 'Home', icon: Film },
          { id: 'SEARCH', label: 'Search', icon: Search },
          { id: 'SNACKS', label: 'Snacks', icon: Popcorn },
          { id: 'BOOKINGS', label: 'Tickets', icon: Ticket },
          { id: 'NOTIFICATIONS', label: 'Alerts', icon: Bell, badge: unreadCount },
          { id: 'PROFILE', label: 'Profile', icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id && !bookingStep && !selectedMovieId;
          return (
            <button
              key={item.id}
              onClick={() => {
                setBookingStep(null);
                setSelectedMovieId(null);
                setActiveTab(item.id);
              }}
              className={`relative flex flex-col items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-bold ${
                active ? 'text-violet-400' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
              {item.badge > 0 && (
                <span className="absolute top-0.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <TrailerModal
        movie={trailerMovie}
        onClose={() => setTrailerMovie(null)}
        onBook={(m) => startBookingForMovie(m)}
      />
    </div>
  );
};

// ============================================================================
// 6. CINEMA ADMIN PORTAL (MOVIES, SCREENS, SEATS, SHOWTIMES, BOOKINGS, STATS)
// ============================================================================

const CinemaAdminPortal = () => {
  const { state, setState, currentUser, notifyToast } = useContext(AppContext);
  const [selectedCinemaId, setSelectedCinemaId] = useState(
    currentUser.cinemaId || state.cinemas[0]?.id || 'cin-1'
  );
  const [adminTab, setAdminTab] = useState('STATS'); // STATS | MOVIES | SCREENS | SHOWTIMES | BOOKINGS

  const cinema = state.cinemas.find((c) => c.id === selectedCinemaId) || state.cinemas[0];

  // Add Movie Form
  const [newMovieTitle, setNewMovieTitle] = useState('');
  const [newMovieGenre, setNewMovieGenre] = useState('Action, Sci-Fi');
  const [newMovieDuration, setNewMovieDuration] = useState('2h 15m');
  const [newMovieStatus, setNewMovieStatus] = useState('NOW_SHOWING');

  // Add Showtime Form
  const [stMovieId, setStMovieId] = useState(state.movies[0]?.id || 'mov-1');
  const [stScreenId, setStScreenId] = useState(cinema?.screens[0]?.id || '');
  const [stDate, setStDate] = useState(getRelativeDate(0));
  const [stTime, setStTime] = useState('19:00');
  const [stPrice, setStPrice] = useState(14);

  // Screen & Seat Editor State
  const [editingScreenId, setEditingScreenId] = useState(cinema?.screens[0]?.id || '');
  const [newScreenName, setNewScreenName] = useState('');
  const [newScreenRows, setNewScreenRows] = useState(7);
  const [newScreenCols, setNewScreenCols] = useState(10);

  useEffect(() => {
    if (cinema?.screens[0]) {
      setStScreenId(cinema.screens[0].id);
      setEditingScreenId(cinema.screens[0].id);
    }
  }, [selectedCinemaId]);

  const cinemaBookings = state.bookings.filter((b) => b.cinemaId === cinema?.id);
  const confirmedCinemaBookings = cinemaBookings.filter((b) => b.status !== 'CANCELLED');
  const totalRevenue = confirmedCinemaBookings.reduce((s, b) => s + b.totalPaid, 0);
  const totalTicketsSold = confirmedCinemaBookings.reduce((s, b) => s + b.seats.length, 0);
  const cinemaShowtimes = state.showtimes.filter((s) => s.cinemaId === cinema?.id);

  // Add Movie Handler
  const handleAddMovie = (e) => {
    e.preventDefault();
    if (!newMovieTitle.trim()) return;
    const gradients = [
      'from-purple-600 via-indigo-900 to-slate-950',
      'from-emerald-600 via-teal-900 to-slate-950',
      'from-rose-600 via-red-950 to-black',
    ];
    const created = {
      id: 'mov-' + Date.now(),
      title: newMovieTitle.trim(),
      tagline: 'Experience it exclusively in theaters.',
      synopsis: 'Newly added feature presentation at ' + cinema.name,
      genres: newMovieGenre.split(',').map((g) => g.trim()).filter(Boolean),
      language: 'English',
      duration: newMovieDuration,
      rating: 8.5,
      votes: 120,
      certificate: 'PG-13',
      status: newMovieStatus,
      popular: true,
      recommended: true,
      releaseDate: getRelativeDate(0),
      director: 'Featured Filmmaker',
      cast: ['Lead Cast A', 'Lead Cast B'],
      formats: ['IMAX 2D', 'Dolby Atmos', 'Standard'],
      gradient: gradients[state.movies.length % gradients.length],
      accent: '#8B5CF6',
      trailerDuration: '02:10',
      reviews: [],
    };
    setState((prev) => ({ ...prev, movies: [created, ...prev.movies] }));
    setNewMovieTitle('');
    notifyToast('Movie Added', `"${created.title}" is now live in the catalog.`);
  };

  // Add Showtime Handler
  const handleAddShowtime = (e) => {
    e.preventDefault();
    const scr = cinema.screens.find((s) => s.id === stScreenId) || cinema.screens[0];
    if (!scr) return;
    const created = {
      id: 'sh-' + Date.now(),
      movieId: stMovieId,
      cinemaId: cinema.id,
      screenId: scr.id,
      date: stDate,
      time: stTime,
      basePrice: Number(stPrice),
      format: scr.format,
    };
    setState((prev) => ({ ...prev, showtimes: [...prev.showtimes, created] }));
    notifyToast('Showtime Scheduled', `${stTime} on ${formatDisplayDate(stDate)} ($${stPrice})`);
  };

  // Toggle Seat Maintenance Block
  const toggleBlockedSeat = (screenId, seatId) => {
    setState((prev) => ({
      ...prev,
      cinemas: prev.cinemas.map((c) => {
        if (c.id !== cinema.id) return c;
        return {
          ...c,
          screens: c.screens.map((sc) => {
            if (sc.id !== screenId) return sc;
            const exists = sc.blockedSeats.includes(seatId);
            return {
              ...sc,
              blockedSeats: exists
                ? sc.blockedSeats.filter((s) => s !== seatId)
                : [...sc.blockedSeats, seatId],
            };
          }),
        };
      }),
    }));
  };

  const activeEditScreen = cinema?.screens.find((s) => s.id === editingScreenId) || cinema?.screens[0];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-20 space-y-6">
      {/* Header & Cinema Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#121622] border border-amber-500/25 rounded-2xl p-4 sm:p-5">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-500/20 text-amber-300">
            Cinema Admin Portal
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-white mt-1">{cinema?.name}</h1>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400">Managing:</label>
          <select
            value={selectedCinemaId}
            onChange={(e) => setSelectedCinemaId(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#0B0D13] border border-white/15 text-xs font-bold text-white"
          >
            {state.cinemas.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'STATS', label: 'Revenue & Analytics', icon: BarChart3 },
          { id: 'MOVIES', label: 'Manage Movies', icon: Film },
          { id: 'SCREENS', label: 'Screens & Seat Config', icon: Armchair },
          { id: 'SHOWTIMES', label: 'Showtimes & Pricing', icon: Clock },
          { id: 'BOOKINGS', label: 'Bookings & Customers', icon: Ticket },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setAdminTab(t.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                adminTab === t.id
                  ? 'bg-amber-500 text-slate-950 shadow-lg'
                  : 'bg-[#121622] border border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: REVENUE & BOOKING STATS */}
      {adminTab === 'STATS' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#121622] border border-white/10 rounded-2xl p-5">
              <p className="text-xs text-slate-400">Gross Box Office</p>
              <p className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">
                ${totalRevenue.toFixed(2)}
              </p>
              <p className="text-[11px] text-emerald-300/80 mt-1">+14.2% vs last week</p>
            </div>
            <div className="bg-[#121622] border border-white/10 rounded-2xl p-5">
              <p className="text-xs text-slate-400">Tickets Sold</p>
              <p className="text-2xl sm:text-3xl font-black text-white mt-1">{totalTicketsSold}</p>
              <p className="text-[11px] text-slate-400 mt-1">Across {confirmedCinemaBookings.length} orders</p>
            </div>
            <div className="bg-[#121622] border border-white/10 rounded-2xl p-5">
              <p className="text-xs text-slate-400">Active Screens</p>
              <p className="text-2xl sm:text-3xl font-black text-amber-400 mt-1">
                {cinema?.screens.length || 0}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">{cinemaShowtimes.length} scheduled shows</p>
            </div>
            <div className="bg-[#121622] border border-white/10 rounded-2xl p-5">
              <p className="text-xs text-slate-400">Cancellations</p>
              <p className="text-2xl sm:text-3xl font-black text-rose-400 mt-1">
                {cinemaBookings.filter((b) => b.status === 'CANCELLED').length}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Auto-processed per rules</p>
            </div>
          </div>

          {/* Revenue by Movie Bar Chart */}
          <div className="bg-[#121622] border border-white/10 rounded-2xl p-6">
            <h3 className="font-bold text-white text-sm mb-4">Box Office Performance by Movie</h3>
            <div className="space-y-4">
              {state.movies.slice(0, 4).map((m) => {
                const movRev = confirmedCinemaBookings
                  .filter((b) => b.movieId === m.id)
                  .reduce((s, b) => s + b.totalPaid, 0);
                const pct = Math.min(100, Math.max(8, Math.round((movRev / Math.max(1, totalRevenue)) * 100)));
                return (
                  <div key={m.id} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-white">{m.title}</span>
                      <span className="text-amber-300 font-bold">${movRev.toFixed(2)}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANAGE MOVIES */}
      {adminTab === 'MOVIES' && (
        <div className="grid md:grid-cols-3 gap-6">
          <form
            onSubmit={handleAddMovie}
            className="bg-[#121622] border border-white/10 rounded-2xl p-5 space-y-3.5 h-fit"
          >
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-400" /> Add Movie to Catalog
            </h3>
            <input
              type="text"
              value={newMovieTitle}
              onChange={(e) => setNewMovieTitle(e.target.value)}
              placeholder="Movie Title"
              className="w-full px-3.5 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white"
            />
            <input
              type="text"
              value={newMovieGenre}
              onChange={(e) => setNewMovieGenre(e.target.value)}
              placeholder="Genres (comma separated)"
              className="w-full px-3.5 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white"
            />
            <input
              type="text"
              value={newMovieDuration}
              onChange={(e) => setNewMovieDuration(e.target.value)}
              placeholder="Duration (e.g. 2h 15m)"
              className="w-full px-3.5 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white"
            />
            <select
              value={newMovieStatus}
              onChange={(e) => setNewMovieStatus(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white"
            >
              <option value="NOW_SHOWING">Now Showing</option>
              <option value="COMING_SOON">Coming Soon</option>
            </select>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
            >
              Publish Movie
            </button>
          </form>

          <div className="md:col-span-2 space-y-3">
            {state.movies.map((m) => (
              <div
                key={m.id}
                className="bg-[#121622] border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-sm">{m.title}</h4>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/10 text-slate-300">
                      {m.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {m.genres.join(', ')} • {m.duration} • Rating {m.rating}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setState((prev) => ({
                        ...prev,
                        movies: prev.movies.map((item) =>
                          item.id === m.id
                            ? {
                                ...item,
                                status: item.status === 'NOW_SHOWING' ? 'COMING_SOON' : 'NOW_SHOWING',
                              }
                            : item
                        ),
                      }));
                      notifyToast('Status Updated', `${m.title} release status toggled.`);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
                  >
                    Toggle Status
                  </button>
                  <button
                    onClick={() => {
                      setState((prev) => ({
                        ...prev,
                        movies: prev.movies.filter((item) => item.id !== m.id),
                      }));
                      notifyToast('Movie Removed', `${m.title} deleted from catalog.`, 'info');
                    }}
                    className="p-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: MANAGE SCREENS & CONFIGURE SEATS */}
      {adminTab === 'SCREENS' && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <div className="bg-[#121622] border border-white/10 rounded-2xl p-4 space-y-2.5">
              <h3 className="font-bold text-white text-sm">Auditoriums</h3>
              {cinema.screens.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => setEditingScreenId(sc.id)}
                  className={`w-full p-3 rounded-xl border text-left transition ${
                    activeEditScreen?.id === sc.id
                      ? 'bg-amber-500/15 border-amber-500 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300'
                  }`}
                >
                  <p className="font-bold text-xs">{sc.name}</p>
                  <p className="text-[11px] text-slate-400">
                    {sc.rows} Rows × {sc.cols} Cols • {sc.blockedSeats.length} Blocked
                  </p>
                </button>
              ))}
            </div>

            {/* Add New Screen */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newScreenName.trim()) return;
                const newScr = {
                  id: 'scr-' + Date.now(),
                  name: newScreenName.trim(),
                  format: 'Dolby Atmos',
                  rows: Number(newScreenRows),
                  cols: Number(newScreenCols),
                  vipRows: [Number(newScreenRows) - 1],
                  premiumRows: [Math.floor(Number(newScreenRows) / 2)],
                  blockedSeats: [],
                };
                setState((prev) => ({
                  ...prev,
                  cinemas: prev.cinemas.map((c) =>
                    c.id === cinema.id ? { ...c, screens: [...c.screens, newScr] } : c
                  ),
                }));
                setNewScreenName('');
                setEditingScreenId(newScr.id);
                notifyToast('Screen Added', `${newScr.name} created.`);
              }}
              className="bg-[#121622] border border-white/10 rounded-2xl p-4 space-y-3"
            >
              <h4 className="font-bold text-white text-xs">Add New Screen</h4>
              <input
                type="text"
                value={newScreenName}
                onChange={(e) => setNewScreenName(e.target.value)}
                placeholder="e.g. Audi 3 - VIP Lounge"
                className="w-full px-3 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white"
              />
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-slate-400 text-[10px]">Rows (4-10)</label>
                  <input
                    type="number"
                    min="4"
                    max="10"
                    value={newScreenRows}
                    onChange={(e) => setNewScreenRows(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#0B0D13] border border-white/10 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[10px]">Cols (6-14)</label>
                  <input
                    type="number"
                    min="6"
                    max="14"
                    value={newScreenCols}
                    onChange={(e) => setNewScreenCols(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#0B0D13] border border-white/10 text-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-amber-500 text-slate-950 font-black text-xs"
              >
                Create Auditorium
              </button>
            </form>
          </div>

          {/* Interactive Seat Maintenance Configurator */}
          {activeEditScreen && (
            <div className="md:col-span-2 bg-[#121622] border border-white/10 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-white text-sm">
                    Seat Maintenance Map: {activeEditScreen.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Click any seat to block/unblock it for maintenance (updates live in Customer Booking!)
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto py-4">
                <div className="min-w-[440px] flex flex-col items-center gap-1.5">
                  {Array.from({ length: activeEditScreen.rows }).map((_, rIdx) => {
                    const rowChar = String.fromCharCode(65 + rIdx);
                    return (
                      <div key={rowChar} className="flex items-center gap-1.5">
                        <span className="w-5 text-xs font-mono text-slate-500">{rowChar}</span>
                        {Array.from({ length: activeEditScreen.cols }).map((__, cIdx) => {
                          const seatId = `${rowChar}${cIdx + 1}`;
                          const blocked = activeEditScreen.blockedSeats.includes(seatId);
                          return (
                            <button
                              key={seatId}
                              onClick={() => toggleBlockedSeat(activeEditScreen.id, seatId)}
                              className={`w-7 h-7 rounded text-[10px] font-bold border transition ${
                                blocked
                                  ? 'bg-rose-600/30 border-rose-500 text-rose-300'
                                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200 hover:bg-emerald-500/30'
                              }`}
                            >
                              {blocked ? '✕' : cIdx + 1}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ADD SHOWTIMES & MANAGE TICKET PRICES */}
      {adminTab === 'SHOWTIMES' && (
        <div className="grid md:grid-cols-3 gap-6">
          <form
            onSubmit={handleAddShowtime}
            className="bg-[#121622] border border-white/10 rounded-2xl p-5 space-y-3.5 h-fit"
          >
            <h3 className="font-bold text-white text-sm">Schedule Showtime & Base Price</h3>
            <div>
              <label className="text-[11px] text-slate-400">Movie</label>
              <select
                value={stMovieId}
                onChange={(e) => setStMovieId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white mt-1"
              >
                {state.movies.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] text-slate-400">Auditorium</label>
              <select
                value={stScreenId}
                onChange={(e) => setStScreenId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white mt-1"
              >
                {cinema.screens.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.format})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-slate-400">Date</label>
                <input
                  type="date"
                  value={stDate}
                  onChange={(e) => setStDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400">Time</label>
                <input
                  type="time"
                  value={stTime}
                  onChange={(e) => setStTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white mt-1"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] text-slate-400">Standard Base Ticket Price ($)</label>
              <input
                type="number"
                min="5"
                max="100"
                value={stPrice}
                onChange={(e) => setStPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white mt-1"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
            >
              Add Showtime
            </button>
          </form>

          <div className="md:col-span-2 space-y-2.5">
            {cinemaShowtimes.map((sh) => {
              const mov = state.movies.find((m) => m.id === sh.movieId);
              const scr = cinema.screens.find((s) => s.id === sh.screenId);
              return (
                <div
                  key={sh.id}
                  className="bg-[#121622] border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <h4 className="font-bold text-white text-sm">{mov?.title}</h4>
                    <p className="text-xs text-slate-400">
                      {scr?.name} • {formatDisplayDate(sh.date)} at <span className="text-white font-bold">{sh.time}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">$</span>
                    <input
                      type="number"
                      value={sh.basePrice}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setState((prev) => ({
                          ...prev,
                          showtimes: prev.showtimes.map((item) =>
                            item.id === sh.id ? { ...item, basePrice: val } : item
                          ),
                        }));
                      }}
                      className="w-16 px-2 py-1 rounded-lg bg-[#0B0D13] border border-white/15 text-xs font-bold text-amber-300"
                    />
                    <button
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          showtimes: prev.showtimes.filter((item) => item.id !== sh.id),
                        }))
                      }
                      className="p-2 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: VIEW BOOKINGS, CUSTOMERS & MANAGE CANCELLATIONS */}
      {adminTab === 'BOOKINGS' && (
        <div className="bg-[#121622] border border-white/10 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <h3 className="font-bold text-white text-sm">Cinema Reservations & Customer Ledger</h3>
            <span className="text-xs text-slate-400">{cinemaBookings.length} total records</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3.5">Booking ID</th>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Movie & Time</th>
                  <th className="p-3.5">Seats</th>
                  <th className="p-3.5">Paid</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {cinemaBookings.map((b) => {
                  const mov = state.movies.find((m) => m.id === b.movieId);
                  return (
                    <tr key={b.id} className="hover:bg-white/[0.02]">
                      <td className="p-3.5 font-mono font-bold text-violet-400">{b.id}</td>
                      <td className="p-3.5 font-semibold">{b.userName}</td>
                      <td className="p-3.5">
                        <div className="font-bold text-white">{mov?.title}</div>
                        <div className="text-[11px] text-slate-400">
                          {formatDisplayDate(b.date)} {b.time}
                        </div>
                      </td>
                      <td className="p-3.5 font-bold text-emerald-400">{b.seats.join(', ')}</td>
                      <td className="p-3.5 font-bold">${b.totalPaid.toFixed(2)}</td>
                      <td className="p-3.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            b.status === 'CONFIRMED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : b.status === 'CANCELLED'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="p-3.5">
                        {b.status === 'CONFIRMED' && (
                          <button
                            onClick={() => {
                              setState((prev) => ({
                                ...prev,
                                bookings: prev.bookings.map((item) =>
                                  item.id === b.id
                                    ? {
                                        ...item,
                                        status: 'CANCELLED',
                                        refundAmount: b.totalPaid,
                                        cancelReason: 'Admin Override Full Refund',
                                      }
                                    : item
                                ),
                              }));
                              notifyToast('Admin Refund Issued', `Booking #${b.id} cancelled & seats released.`);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-[11px] font-bold"
                          >
                            Cancel & Refund
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 7. SUPER ADMIN PORTAL (PLATFORM OVERVIEW, CINEMAS, ADMINS, USERS, SETTINGS)
// ============================================================================

const SuperAdminPortal = () => {
  const { state, setState, notifyToast, resetDemoData } = useContext(AppContext);
  const [superTab, setSuperTab] = useState('OVERVIEW'); // OVERVIEW | CINEMAS | USERS | SETTINGS

  // New Cinema Form
  const [cinName, setCinName] = useState('');
  const [cinCity, setCinCity] = useState('Pokhara');
  const [cinAddress, setCinAddress] = useState('');

  // New Cinema Admin Form
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminCinemaId, setAdminCinemaId] = useState(state.cinemas[0]?.id || 'cin-1');

  const totalGMV = state.bookings
    .filter((b) => b.status !== 'CANCELLED')
    .reduce((s, b) => s + b.totalPaid, 0);

  const handleCreateCinema = (e) => {
    e.preventDefault();
    if (!cinName.trim()) return;
    const newCin = {
      id: 'cin-' + Date.now(),
      name: cinName.trim(),
      city: cinCity.trim(),
      address: cinAddress.trim() || 'Main Boulevard, ' + cinCity,
      distance: '4.8 km',
      amenities: ['4K Laser', 'Dolby Atmos', 'Recliners'],
      active: true,
      screens: [
        {
          id: 'scr-' + Date.now(),
          name: 'Audi 1 - Premier',
          format: 'Dolby Atmos',
          rows: 7,
          cols: 10,
          vipRows: [5, 6],
          premiumRows: [3, 4],
          blockedSeats: [],
        },
      ],
    };
    setState((prev) => ({ ...prev, cinemas: [...prev.cinemas, newCin] }));
    setCinName('');
    setCinAddress('');
    notifyToast('Cinema Onboarded', `${newCin.name} added to platform.`);
  };

  const handleCreateCinemaAdmin = (e) => {
    e.preventDefault();
    if (!adminName.trim() || !adminEmail.trim()) return;
    const newAdm = {
      id: 'usr-' + Date.now(),
      name: adminName.trim(),
      email: adminEmail.trim(),
      phone: '+977-9800001111',
      role: 'CINEMA_ADMIN',
      cinemaId: adminCinemaId,
      active: true,
    };
    setState((prev) => ({ ...prev, users: [...prev.users, newAdm] }));
    setAdminName('');
    setAdminEmail('');
    notifyToast('Cinema Admin Assigned', `${newAdm.name} granted management access.`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-20 space-y-6">
      {/* Super Admin Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#121622] border border-rose-500/30 rounded-2xl p-5">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-500/20 text-rose-300">
            Super Admin Command Center
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-white mt-1">
            NextGen Cinema Global Platform Governance
          </h1>
        </div>
        <button
          onClick={resetDemoData}
          className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Reset Demo State
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'OVERVIEW', label: 'Platform Reports', icon: TrendingUp },
          { id: 'CINEMAS', label: 'Cinemas & Cinema Admins', icon: Building2 },
          { id: 'USERS', label: 'Users & Moderation', icon: Users },
          { id: 'SETTINGS', label: 'Global System Settings', icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setSuperTab(t.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                superTab === t.id
                  ? 'bg-rose-600 text-white shadow-lg'
                  : 'bg-[#121622] border border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PLATFORM REPORTS */}
      {superTab === 'OVERVIEW' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#121622] border border-white/10 rounded-2xl p-5">
              <p className="text-xs text-slate-400">Platform Gross GMV</p>
              <p className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">
                ${totalGMV.toFixed(2)}
              </p>
            </div>
            <div className="bg-[#121622] border border-white/10 rounded-2xl p-5">
              <p className="text-xs text-slate-400">Partner Cinemas</p>
              <p className="text-2xl sm:text-3xl font-black text-white mt-1">{state.cinemas.length}</p>
            </div>
            <div className="bg-[#121622] border border-white/10 rounded-2xl p-5">
              <p className="text-xs text-slate-400">Registered Accounts</p>
              <p className="text-2xl sm:text-3xl font-black text-violet-400 mt-1">{state.users.length}</p>
            </div>
            <div className="bg-[#121622] border border-white/10 rounded-2xl p-5">
              <p className="text-xs text-slate-400">Catalog Titles</p>
              <p className="text-2xl sm:text-3xl font-black text-amber-400 mt-1">{state.movies.length}</p>
            </div>
          </div>

          <div className="bg-[#121622] border border-white/10 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-white text-sm">Revenue Breakdown by Partner Cinema</h3>
            {state.cinemas.map((c) => {
              const rev = state.bookings
                .filter((b) => b.cinemaId === c.id && b.status !== 'CANCELLED')
                .reduce((s, b) => s + b.totalPaid, 0);
              const share = Math.min(100, Math.max(6, Math.round((rev / Math.max(1, totalGMV)) * 100)));
              return (
                <div key={c.id} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-white">
                      {c.name} <span className="text-slate-400">({c.city})</span>
                    </span>
                    <span className="font-bold text-emerald-400">${rev.toFixed(2)}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-rose-500"
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: MANAGE CINEMAS & CINEMA ADMINS */}
      {superTab === 'CINEMAS' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left: Cinemas */}
          <div className="space-y-4">
            <form
              onSubmit={handleCreateCinema}
              className="bg-[#121622] border border-white/10 rounded-2xl p-5 space-y-3"
            >
              <h3 className="font-bold text-white text-sm">Onboard New Cinema</h3>
              <input
                type="text"
                value={cinName}
                onChange={(e) => setCinName(e.target.value)}
                placeholder="Cinema Name (e.g. NextGen Cinema Pokhara Lakeview)"
                className="w-full px-3.5 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={cinCity}
                  onChange={(e) => setCinCity(e.target.value)}
                  placeholder="City"
                  className="px-3.5 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white"
                />
                <input
                  type="text"
                  value={cinAddress}
                  onChange={(e) => setCinAddress(e.target.value)}
                  placeholder="Street Address"
                  className="px-3.5 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
              >
                Add Partner Cinema
              </button>
            </form>

            <div className="space-y-2.5">
              {state.cinemas.map((c) => (
                <div
                  key={c.id}
                  className="bg-[#121622] border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <h4 className="font-bold text-white text-sm">{c.name}</h4>
                    <p className="text-xs text-slate-400">
                      {c.city} • {c.screens.length} Screens
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setState((prev) => ({
                        ...prev,
                        cinemas: prev.cinemas.map((item) =>
                          item.id === c.id ? { ...item, active: !item.active } : item
                        ),
                      }));
                      notifyToast('Cinema Status Updated', `${c.name} visibility toggled.`);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                      c.active
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {c.active ? 'Active' : 'Suspended'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Cinema Admins */}
          <div className="space-y-4">
            <form
              onSubmit={handleCreateCinemaAdmin}
              className="bg-[#121622] border border-white/10 rounded-2xl p-5 space-y-3"
            >
              <h3 className="font-bold text-white text-sm">Assign Cinema Admin</h3>
              <input
                type="text"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                placeholder="Admin Full Name"
                className="w-full px-3.5 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white"
              />
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="Admin Email"
                className="w-full px-3.5 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white"
              />
              <select
                value={adminCinemaId}
                onChange={(e) => setAdminCinemaId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs text-white"
              >
                {state.cinemas.map((c) => (
                  <option key={c.id} value={c.id}>
                    Assign to: {c.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs"
              >
                Create Cinema Admin
              </button>
            </form>

            <div className="space-y-2.5">
              {state.users
                .filter((u) => u.role === 'CINEMA_ADMIN')
                .map((adm) => {
                  const assignedCin = state.cinemas.find((c) => c.id === adm.cinemaId);
                  return (
                    <div
                      key={adm.id}
                      className="bg-[#121622] border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-3"
                    >
                      <div>
                        <h4 className="font-bold text-white text-sm">{adm.name}</h4>
                        <p className="text-xs text-slate-400">
                          {adm.email} • {assignedCin?.name || 'All Cinemas'}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 text-[10px] font-bold">
                        CINEMA ADMIN
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: USERS MANAGEMENT */}
      {superTab === 'USERS' && (
        <div className="bg-[#121622] border border-white/10 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-white/10">
            <h3 className="font-bold text-white text-sm">Platform User Directory</h3>
          </div>
          <div className="divide-y divide-white/5">
            {state.users.map((u) => (
              <div key={u.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{u.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/10 text-slate-300">
                      {u.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {u.email} • {u.phone}
                  </p>
                </div>
                {u.role !== 'SUPER_ADMIN' && (
                  <button
                    onClick={() => {
                      setState((prev) => ({
                        ...prev,
                        users: prev.users.map((item) =>
                          item.id === u.id ? { ...item, active: !item.active } : item
                        ),
                      }));
                      notifyToast('User Status Updated', `${u.name} account status changed.`);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                      u.active
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {u.active ? 'Active Account' : 'Suspended'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: GLOBAL SYSTEM SETTINGS */}
      {superTab === 'SETTINGS' && (
        <div className="max-w-2xl bg-[#121622] border border-white/10 rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="font-bold text-white text-base">Platform Fees & Cancellation Policy Engine</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Changes saved here immediately govern all Customer checkouts and refund eligibility rules.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Platform Convenience Fee (%)
              </label>
              <input
                type="number"
                value={state.settings.convenienceFeePercent}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, convenienceFeePercent: Number(e.target.value) },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D13] border border-white/10 text-white font-bold"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">VAT / Tax Rate (%)</label>
              <input
                type="number"
                value={state.settings.taxPercent}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, taxPercent: Number(e.target.value) },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D13] border border-white/10 text-white font-bold"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                100% Full Refund Window (Hours before show)
              </label>
              <input
                type="number"
                value={state.settings.freeCancelHours}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, freeCancelHours: Number(e.target.value) },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D13] border border-white/10 text-white font-bold"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Partial Refund Percentage (%)
              </label>
              <input
                type="number"
                value={state.settings.partialRefundPercent}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, partialRefundPercent: Number(e.target.value) },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D13] border border-white/10 text-white font-bold"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-white">Platform Maintenance Mode</p>
              <p className="text-xs text-slate-400">Temporarily pause customer ticket bookings</p>
            </div>
            <button
              onClick={() => {
                setState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, maintenanceMode: !prev.settings.maintenanceMode },
                }));
                notifyToast('Maintenance Mode Toggled', 'Platform state updated.');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-black transition ${
                state.settings.maintenanceMode
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-white/10 text-slate-300'
              }`}
            >
              {state.settings.maintenanceMode ? 'ENABLED' : 'OFF'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 8. ROOT SHELL WITH INSTANT ROLE SWITCHER BAR
// ============================================================================

const CineVerseShell = () => {
  const { currentUser, showSplash, setShowSplash, switchRoleQuickly, setAuthMode } = useContext(AppContext);

  return (
    <div className="min-h-screen bg-[#0B0D13] text-slate-100 font-sans selection:bg-violet-500 selection:text-white">
      {showSplash && <SplashScreen onSkip={() => setShowSplash(false)} />}
      <AuthModal />

      {/* Top Role Switcher & Demo Command Bar */}
      <div className="sticky top-0 z-30 bg-[#08090E]/90 backdrop-blur-xl border-b border-white/10 px-4 py-2">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Active Portal:</span>
            <strong className="text-white">{currentUser.role.replace('_', ' ')}</strong>
          </div>

          <div className="flex items-center gap-1.5">
            {[
              { role: 'CUSTOMER', label: 'Customer App', color: 'violet' },
              { role: 'CINEMA_ADMIN', label: 'Cinema Admin', color: 'amber' },
              { role: 'SUPER_ADMIN', label: 'Super Admin', color: 'rose' },
            ].map((r) => {
              const isCurrent = currentUser.role === r.role;
              return (
                <button
                  key={r.role}
                  onClick={() => switchRoleQuickly(r.role)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    isCurrent
                      ? r.color === 'violet'
                        ? 'bg-violet-600 text-white'
                        : r.color === 'amber'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-rose-600 text-white'
                      : 'bg-white/5 hover:bg-white/10 text-slate-300'
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
            <button
              onClick={() => setAuthMode('LOGIN')}
              className="ml-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-slate-300"
            >
              Auth
            </button>
          </div>
        </div>
      </div>

      {/* Render Portal Based on Role */}
      {currentUser.role === 'CUSTOMER' && <CustomerPortal />}
      {currentUser.role === 'CINEMA_ADMIN' && <CinemaAdminPortal />}
      {currentUser.role === 'SUPER_ADMIN' && <SuperAdminPortal />}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <CineVerseShell />
    </AppProvider>
  );
}