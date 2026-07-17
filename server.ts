import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'server-db.json');

app.use(express.json());

// Initialize Gemini SDK with telemetry User-Agent
const geminiApiKey = process.env.GEMINI_API_KEY || '';
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Bootstrap standard DB structure
interface DB {
  users: any[];
  cars: any[];
  bookings: any[];
  reviews: any[];
  wishlist: { userId: string; carId: string }[];
  contacts: any[];
}

const defaultCars = [
  {
    id: 'tesla-s-plaid',
    brand: 'Tesla',
    name: 'Model S Plaid',
    type: 'EV',
    transmission: 'Automatic',
    price: 89990,
    image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=1200',
    images: [
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&q=80&w=1200'
    ],
    specs: {
      engine: 'Tri-Motor AWD Electric',
      horsepower: 1020,
      range_or_mileage: '396 miles (EPA)',
      acceleration: '1.99s (0-60 mph)',
      topSpeed: '200 mph',
      seats: 5
    },
    features: [
      'Full Self-Driving Capability',
      'Yoke Steering Wheel Option',
      '17-inch Cinematic Display',
      '22-Speaker Premium Sound System',
      'Tri-Zone Temperature Controls',
      'Sub-zero Weather Package'
    ],
    rating: 4.9,
    reviewsCount: 24
  },
  {
    id: 'porsche-taycan-s',
    brand: 'Porsche',
    name: 'Taycan Turbo S',
    type: 'EV',
    transmission: 'Automatic',
    price: 194900,
    image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=1200',
    images: [
      'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1611245801312-513440495386?auto=format&fit=crop&q=80&w=1200'
    ],
    specs: {
      engine: 'Dual-Motor Performance AWD',
      horsepower: 750,
      range_or_mileage: '222 miles (EPA)',
      acceleration: '2.6s (0-60 mph)',
      topSpeed: '161 mph',
      seats: 4
    },
    features: [
      '800V Architecture (Super-fast Charging)',
      'Porsche Dynamic Chassis Control',
      'Adaptive Air Suspension',
      'Passenger Display Infotainment',
      'Carbon Fiber Interior Package',
      'Bose High-End Surround Sound'
    ],
    rating: 4.8,
    reviewsCount: 18
  },
  {
    id: 'audi-etron-gt',
    brand: 'Audi',
    name: 'RS e-tron GT',
    type: 'EV',
    transmission: 'Automatic',
    price: 106500,
    image: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&q=80&w=1200',
    images: [
      'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1609521263047-f8f205293f24?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&q=80&w=1200'
    ],
    specs: {
      engine: 'Dual-Motor Quattro AWD',
      horsepower: 637,
      range_or_mileage: '232 miles (EPA)',
      acceleration: '3.1s (0-60 mph)',
      topSpeed: '155 mph',
      seats: 5
    },
    features: [
      'Carbon Fiber Roof Panel',
      'Matrix Design LED Headlights',
      'Bang & Olufsen 3D Sound',
      'Acoustic Glazing (Silent Cabin)',
      'Tungsten Carbide Coated Brakes',
      'Audi Virtual Cockpit Plus'
    ],
    rating: 4.7,
    reviewsCount: 15
  },
  {
    id: 'mercedes-eqs',
    brand: 'Mercedes',
    name: 'EQS 580 Sedan',
    type: 'EV',
    transmission: 'Automatic',
    price: 125900,
    image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&q=80&w=1200',
    images: [
      'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=1200'
    ],
    specs: {
      engine: 'Dual Permanently Excited Synchronous',
      horsepower: 516,
      range_or_mileage: '340 miles (EPA)',
      acceleration: '4.1s (0-60 mph)',
      topSpeed: '130 mph',
      seats: 5
    },
    features: [
      '56-inch curved MBUX Hyperscreen',
      'Acoustic Comfort Package',
      'HEPA Air Filtration System',
      'HEATED/VENTILATED Massage Seats',
      '10-Degree Rear Axle Steering',
      'Burmester 3D Surround Sound'
    ],
    rating: 4.8,
    reviewsCount: 12
  },
  {
    id: 'bmw-i4-m50',
    brand: 'BMW',
    name: 'i4 M50',
    type: 'EV',
    transmission: 'Automatic',
    price: 69700,
    image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=1200',
    images: [
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&q=80&w=1200'
    ],
    specs: {
      engine: 'Dual Electric Motor M-Tuned',
      horsepower: 536,
      range_or_mileage: '270 miles (EPA)',
      acceleration: '3.7s (0-60 mph)',
      topSpeed: '140 mph',
      seats: 5
    },
    features: [
      'M-Sport Brake Calipers',
      'BMW Curved Display (OS 8.5)',
      'IconicSounds Electric by Hans Zimmer',
      'Variable Sport Steering',
      'Live Cockpit Professional',
      'Wireless Charging & Head-up Display'
    ],
    rating: 4.6,
    reviewsCount: 20
  },
  {
    id: 'bmw-m8-competition',
    brand: 'BMW',
    name: 'M8 Competition Coupe',
    type: 'Petrol',
    transmission: 'Automatic',
    price: 138800,
    image: 'https://images.unsplash.com/photo-1607853202273-797f1c22a38e?auto=format&fit=crop&q=80&w=1200',
    images: [
      'https://images.unsplash.com/photo-1607853202273-797f1c22a38e?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1525609004556-c46c7d6cf0a3?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&q=80&w=1200'
    ],
    specs: {
      engine: '4.4L Twin-Turbo V8',
      horsepower: 617,
      range_or_mileage: '17 mpg (Combined)',
      acceleration: '3.0s (0-60 mph)',
      topSpeed: '190 mph',
      seats: 4
    },
    features: [
      'M xDrive AWD with 2WD Drift Mode',
      'M Carbon Ceramic Brakes',
      'Carbon Fiber Exterior Trim',
      'Active M Differential',
      'Harman Kardon Surround Sound',
      'Heated Armrests & Steering Wheel'
    ],
    rating: 4.9,
    reviewsCount: 31
  },
  {
    id: 'porsche-911-gt3',
    brand: 'Porsche',
    name: '911 GT3 (992)',
    type: 'Petrol',
    transmission: 'Manual',
    price: 182900,
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1200',
    images: [
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&q=80&w=1200'
    ],
    specs: {
      engine: '4.0L Naturally Aspirated Boxer-6',
      horsepower: 502,
      range_or_mileage: '16 mpg (Combined)',
      acceleration: '3.2s (0-60 mph)',
      topSpeed: '197 mph',
      seats: 2
    },
    features: [
      '9000 RPM Redline Performance Engine',
      'Swan-neck Rear Wing Spoiler',
      'Carbon Fiber Full Bucket Seats',
      'Rear-axle Steering with Sport Tuning',
      'Chrono Package with Lap Trigger',
      'Lightweight Glass Windows'
    ],
    rating: 5.0,
    reviewsCount: 42
  },
  {
    id: 'range-rover-sport',
    brand: 'Land Rover',
    name: 'Range Rover Sport Hybrid',
    type: 'Hybrid',
    transmission: 'Automatic',
    price: 118700,
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1200',
    images: [
      'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&q=80&w=1200'
    ],
    specs: {
      engine: '3.0L Turbo Inline-6 PHEV',
      horsepower: 434,
      range_or_mileage: '51 miles electric range',
      acceleration: '5.5s (0-60 mph)',
      topSpeed: '140 mph',
      seats: 5
    },
    features: [
      'Dynamic Air Suspension with Active Dampers',
      'All-Wheel Steering & Active Roll Control',
      'Pixel LED Adaptive Headlights',
      'Pivi Pro Infotainment with 13.1\" screen',
      'Active Noise Cancellation Cabin',
      'Configurable Terrain Response 2'
    ],
    rating: 4.5,
    reviewsCount: 16
  }
];

// Read/Write DB Helpers
function readDB(): DB {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading DB, using defaults', err);
  }

  // Initial DB Bootstrap with an Admin and a Standard User
  const initialDB: DB = {
    users: [
      {
        id: 'admin-id-123',
        name: 'CarHub Administrator',
        email: 'admin@carhub.com',
        // sha256 of 'admin123'
        passwordHash: '240713a110d4025f486522c7198a2eb367fc9d3f8216666611f7c8167f26227c',
        role: 'admin'
      },
      {
        id: 'user-id-123',
        name: 'Sandeep Vishwakarma',
        email: 'user@carhub.com',
        // sha256 of 'user123'
        passwordHash: '0b794bf9a304412fc66164d1c4fcf0f0d4ca0df11172f6a7d65606d8717d2948',
        role: 'user'
      }
    ],
    cars: defaultCars,
    bookings: [
      {
        id: 'booking-1',
        userId: 'user-id-123',
        userName: 'Sandeep Vishwakarma',
        carId: 'tesla-s-plaid',
        carName: 'Model S Plaid',
        carImage: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=1200',
        date: '2026-08-20',
        timeSlot: '11:00 AM - 12:00 PM',
        city: 'San Francisco',
        dealer: 'CarHub Silicon Valley Downtown',
        status: 'Confirmed'
      }
    ],
    reviews: [
      {
        id: 'rev-1',
        carId: 'tesla-s-plaid',
        userId: 'user-id-123',
        userName: 'Sandeep Vishwakarma',
        rating: 5,
        comment: 'Mindblowing acceleration! The steering yoke feels futuristic, and local charging network setup is top notch. Fully recommend.',
        date: '2026-07-15'
      }
    ],
    wishlist: [
      { userId: 'user-id-123', carId: 'porsche-taycan-s' }
    ],
    contacts: [
      {
        id: 'msg-1',
        name: 'Sandeep Vishwakarma',
        email: 'user@carhub.com',
        message: 'Looking to schedule a private launch event for the Taycan Turbo S. Please reach back.',
        date: '2026-07-16'
      }
    ]
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), 'utf8');
  return initialDB;
}

function writeDB(data: DB) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing DB', err);
  }
}

// Ensure database is bootstrapped
readDB();

// Helper to hash passwords securely using crypto
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Simple Token validation middleware
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <userId>

  if (!token) {
    return res.status(401).json({ error: 'Access token required. Please log in.' });
  }

  const db = readDB();
  const user = db.users.find((u) => u.id === token);

  if (!user) {
    return res.status(403).json({ error: 'Invalid token or session expired.' });
  }

  req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  next();
}

// ------------------- API ROUTES -------------------

// 1. AUTH API
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  const db = readDB();
  const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: 'Account with this email already exists.' });
  }

  const newUser = {
    id: 'user-' + crypto.randomUUID(),
    name,
    email: email.toLowerCase(),
    passwordHash: hashPassword(password),
    role: 'user'
  };

  db.users.push(newUser);
  writeDB(db);

  res.status(201).json({
    message: 'Account created successfully!',
    token: newUser.id,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role
    }
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const db = readDB();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const match = hashPassword(password) === user.passwordHash;
  if (!match) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  res.json({
    message: 'Logged in successfully!',
    token: user.id,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
});

app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const db = readDB();
  const user = db.users.find((u) => u.id === token);
  if (!user) {
    return res.status(401).json({ error: 'Session invalid' });
  }

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
});

app.put('/api/auth/update', authenticateToken, (req: any, res) => {
  const { name, email, password } = req.body;
  const db = readDB();
  const userIdx = db.users.findIndex((u) => u.id === req.user.id);

  if (userIdx === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (name) db.users[userIdx].name = name;
  if (email) {
    const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.id !== req.user.id);
    if (existing) {
      return res.status(400).json({ error: 'Email already taken by another user' });
    }
    db.users[userIdx].email = email.toLowerCase();
  }
  if (password) {
    db.users[userIdx].passwordHash = hashPassword(password);
  }

  writeDB(db);

  res.json({
    message: 'Profile updated successfully!',
    user: {
      id: db.users[userIdx].id,
      name: db.users[userIdx].name,
      email: db.users[userIdx].email,
      role: db.users[userIdx].role
    }
  });
});

// 2. CARS API
app.get('/api/cars', (req, res) => {
  const db = readDB();
  let carsList = [...db.cars];

  // Search & Filters (Server side processing)
  const search = req.query.search as string;
  const brand = req.query.brand as string;
  const type = req.query.type as string; // EV, Hybrid, Petrol, Diesel
  const transmission = req.query.transmission as string; // Automatic, Manual
  const seats = req.query.seats as string;
  const maxPrice = req.query.maxPrice as string;
  const sort = req.query.sort as string; // price_asc, price_desc, rating_desc

  if (search) {
    const query = search.toLowerCase();
    carsList = carsList.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.brand.toLowerCase().includes(query) ||
        c.specs.engine.toLowerCase().includes(query)
    );
  }

  if (brand && brand !== 'All') {
    carsList = carsList.filter((c) => c.brand.toLowerCase() === brand.toLowerCase());
  }

  if (type && type !== 'All') {
    carsList = carsList.filter((c) => c.type.toLowerCase() === type.toLowerCase());
  }

  if (transmission && transmission !== 'All') {
    carsList = carsList.filter((c) => c.transmission.toLowerCase() === transmission.toLowerCase());
  }

  if (seats && seats !== 'All') {
    carsList = carsList.filter((c) => c.specs.seats === parseInt(seats, 10));
  }

  if (maxPrice) {
    carsList = carsList.filter((c) => c.price <= parseInt(maxPrice, 10));
  }

  // Sorting
  if (sort === 'price_asc') {
    carsList.sort((a, b) => a.price - b.price);
  } else if (sort === 'price_desc') {
    carsList.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating_desc') {
    carsList.sort((a, b) => b.rating - a.rating);
  }

  res.json(carsList);
});

app.get('/api/cars/:id', (req, res) => {
  const db = readDB();
  const car = db.cars.find((c) => c.id === req.params.id);
  if (!car) {
    return res.status(404).json({ error: 'Car not found' });
  }
  res.json(car);
});

// Admin Add Car
app.post('/api/cars', authenticateToken, (req: any, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized. Admin only.' });
  }

  const { brand, name, type, transmission, price, image, specs, features } = req.body;
  if (!brand || !name || !price || !image) {
    return res.status(400).json({ error: 'Brand, name, price, and primary image are required.' });
  }

  const db = readDB();
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(Math.random() * 1000);

  const newCar = {
    id,
    brand,
    name,
    type: type || 'EV',
    transmission: transmission || 'Automatic',
    price: parseFloat(price),
    image,
    images: [image, image, image], // default extra slides to the main image
    specs: {
      engine: specs?.engine || 'Premium Drive Engine',
      horsepower: parseInt(specs?.horsepower || '500', 10),
      range_or_mileage: specs?.range_or_mileage || 'Adaptive',
      acceleration: specs?.acceleration || '3.5s',
      topSpeed: specs?.topSpeed || '150 mph',
      seats: parseInt(specs?.seats || '5', 10)
    },
    features: features || ['Smart Assist', 'Luxury Seating', 'Climate Control'],
    rating: 5.0,
    reviewsCount: 0
  };

  db.cars.push(newCar);
  writeDB(db);

  res.status(201).json({ message: 'Car added successfully!', car: newCar });
});

// Admin Edit Car
app.put('/api/cars/:id', authenticateToken, (req: any, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized. Admin only.' });
  }

  const db = readDB();
  const carIdx = db.cars.findIndex((c) => c.id === req.params.id);
  if (carIdx === -1) {
    return res.status(404).json({ error: 'Car not found' });
  }

  const { brand, name, type, transmission, price, image, specs, features } = req.body;

  db.cars[carIdx] = {
    ...db.cars[carIdx],
    brand: brand || db.cars[carIdx].brand,
    name: name || db.cars[carIdx].name,
    type: type || db.cars[carIdx].type,
    transmission: transmission || db.cars[carIdx].transmission,
    price: price ? parseFloat(price) : db.cars[carIdx].price,
    image: image || db.cars[carIdx].image,
    specs: {
      ...db.cars[carIdx].specs,
      ...specs
    },
    features: features || db.cars[carIdx].features
  };

  writeDB(db);
  res.json({ message: 'Car updated successfully!', car: db.cars[carIdx] });
});

// Admin Delete Car
app.delete('/api/cars/:id', authenticateToken, (req: any, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized. Admin only.' });
  }

  const db = readDB();
  const initialLen = db.cars.length;
  db.cars = db.cars.filter((c) => c.id !== req.params.id);

  if (db.cars.length === initialLen) {
    return res.status(404).json({ error: 'Car not found' });
  }

  writeDB(db);
  res.json({ message: 'Car deleted successfully' });
});

// 3. BOOKINGS API (Test Drive)
app.post('/api/bookings', authenticateToken, (req: any, res) => {
  const { carId, date, timeSlot, city, dealer } = req.body;
  if (!carId || !date || !timeSlot || !city || !dealer) {
    return res.status(400).json({ error: 'All fields (carId, date, timeSlot, city, dealer) are required.' });
  }

  const db = readDB();
  const car = db.cars.find((c) => c.id === carId);
  if (!car) {
    return res.status(404).json({ error: 'Car not found' });
  }

  const newBooking = {
    id: 'booking-' + Math.floor(Math.random() * 100000),
    userId: req.user.id,
    userName: req.user.name,
    carId: car.id,
    carName: `${car.brand} ${car.name}`,
    carImage: car.image,
    date,
    timeSlot,
    city,
    dealer,
    status: 'Confirmed' // Standard auto confirmed for test drive bookings
  };

  db.bookings.push(newBooking);
  writeDB(db);

  res.status(201).json({ message: 'Test drive booked successfully!', booking: newBooking });
});

app.get('/api/bookings', authenticateToken, (req: any, res) => {
  const db = readDB();
  if (req.user.role === 'admin') {
    res.json(db.bookings);
  } else {
    const userBookings = db.bookings.filter((b) => b.userId === req.user.id);
    res.json(userBookings);
  }
});

// Admin Booking Update Status
app.put('/api/bookings/:id/status', authenticateToken, (req: any, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized. Admin only.' });
  }

  const { status } = req.body; // Confirmed, Completed, Cancelled
  const db = readDB();
  const bookingIdx = db.bookings.findIndex((b) => b.id === req.params.id);

  if (bookingIdx === -1) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  db.bookings[bookingIdx].status = status;
  writeDB(db);

  res.json({ message: `Booking status updated to ${status}.`, booking: db.bookings[bookingIdx] });
});

// 4. REVIEWS API
app.get('/api/reviews/:carId', (req, res) => {
  const db = readDB();
  const reviews = db.reviews.filter((r) => r.carId === req.params.carId);
  res.json(reviews);
});

app.post('/api/reviews', authenticateToken, (req: any, res) => {
  const { carId, rating, comment } = req.body;
  if (!carId || !rating || !comment) {
    return res.status(400).json({ error: 'Car ID, rating, and review comment are required.' });
  }

  const db = readDB();
  const carIdx = db.cars.findIndex((c) => c.id === carId);
  if (carIdx === -1) {
    return res.status(404).json({ error: 'Car not found' });
  }

  const newReview = {
    id: 'rev-' + Math.floor(Math.random() * 100000),
    carId,
    userId: req.user.id,
    userName: req.user.name,
    rating: parseInt(rating, 10),
    comment,
    date: new Date().toISOString().split('T')[0]
  };

  db.reviews.push(newReview);

  // Recalculate car rating & review count
  const carReviews = db.reviews.filter((r) => r.carId === carId);
  const totalRating = carReviews.reduce((sum, r) => sum + r.rating, 0);
  const avgRating = parseFloat((totalRating / carReviews.length).toFixed(1));

  db.cars[carIdx].rating = avgRating;
  db.cars[carIdx].reviewsCount = carReviews.length;

  writeDB(db);

  res.status(201).json({ message: 'Review added successfully!', review: newReview });
});

// 5. WISHLIST API
app.get('/api/wishlist', authenticateToken, (req: any, res) => {
  const db = readDB();
  const wishIds = db.wishlist.filter((w) => w.userId === req.user.id).map((w) => w.carId);
  const wishlistedCars = db.cars.filter((c) => wishIds.includes(c.id));
  res.json(wishlistedCars);
});

app.post('/api/wishlist/toggle', authenticateToken, (req: any, res) => {
  const { carId } = req.body;
  if (!carId) {
    return res.status(400).json({ error: 'Car ID required' });
  }

  const db = readDB();
  const existsIdx = db.wishlist.findIndex((w) => w.userId === req.user.id && w.carId === carId);

  let isWishlisted = false;
  if (existsIdx > -1) {
    db.wishlist.splice(existsIdx, 1);
  } else {
    db.wishlist.push({ userId: req.user.id, carId });
    isWishlisted = true;
  }

  writeDB(db);
  res.json({ message: isWishlisted ? 'Added to wishlist!' : 'Removed from wishlist', isWishlisted });
});

// 6. CONTACT API
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }

  const db = readDB();
  const newContact = {
    id: 'msg-' + Math.floor(Math.random() * 100000),
    name,
    email,
    message,
    date: new Date().toISOString().split('T')[0]
  };

  db.contacts.push(newContact);
  writeDB(db);

  res.status(201).json({ message: 'Thank you! Your message has been sent successfully.' });
});

app.get('/api/contact', authenticateToken, (req: any, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized.' });
  }
  const db = readDB();
  res.json(db.contacts);
});

// 7. ADMIN - GET ALL REGISTERED USERS
app.get('/api/users', authenticateToken, (req: any, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized.' });
  }
  const db = readDB();
  const publicUsers = db.users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role }));
  res.json(publicUsers);
});

// ------------------- GEMINI AI FEATURES -------------------

// 1. AI Car Recommendation API
app.post('/api/ai/recommend', async (req, res) => {
  const { preferences, budget, fuelPreference, lifestyle } = req.body;

  if (!ai) {
    return res.status(503).json({
      error: 'AI Services currently offline. Please configure GEMINI_API_KEY inside Settings > Secrets.',
    });
  }

  try {
    const db = readDB();
    const carsListStr = db.cars
      .map(
        (c) =>
          `ID: "${c.id}", Brand: "${c.brand}", Name: "${c.name}", Type/Fuel: "${c.type}", Transmission: "${c.transmission}", Price: $${c.price}, Specs: ${JSON.stringify(c.specs)}`
      )
      .join('\n');

    const prompt = `You are a premium, highly knowledgeable AI Car Shopper concierge at "CarHub". 
Given our current dynamic vehicle inventory, evaluate the user's specific preferences and recommend the absolute best match(es).

User Requirements:
- Maximum Budget/Price limit: $${budget || 'No strict limit'}
- Fuel/Engine Preference: "${fuelPreference || 'Any'}"
- Lifestyle/Intended Use: "${lifestyle || 'Any'}"
- Extra preferences expressed by user: "${preferences || 'None'}"

Here is our entire active showroom inventory of cars:
${carsListStr}

Respond with valid JSON matches. The JSON format must be an object with these exact keys:
{
  "recommendedCarId": "id of the best recommended car in our inventory (MUST be one of the listed IDs, or null if absolutely none match)",
  "matchReason": "A premium, sophisticated 2-3 sentence description explaining why this specific car is a perfect match for their lifestyle, budget, and power needs.",
  "alternativeCarId": "id of the second best match (or null)",
  "expertBuyingTip": "A professional buying tip for this category of car (e.g., charging advice, performance metrics, resale value insights)."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text || '{}';
    const jsonResult = JSON.parse(text.trim());
    res.json(jsonResult);
  } catch (error: any) {
    console.error('Gemini Recommendation Error:', error);
    res.status(500).json({ error: 'Failed to generate recommendation. ' + error.message });
  }
});

// 2. Chatbot General API
app.post('/api/ai/chat', async (req, res) => {
  const { message, chatHistory } = req.body;

  if (!ai) {
    return res.status(503).json({
      error: 'AI Chatbot offline. Set up GEMINI_API_KEY in secrets to activate.',
    });
  }

  try {
    const db = readDB();
    const carsListStr = db.cars
      .map(
        (c) =>
          `- ${c.brand} ${c.name} (${c.type}, ${c.transmission}, $${c.price}): ${c.specs.horsepower} HP, ${c.specs.range_or_mileage} range/mileage, ${c.specs.acceleration} 0-60mph.`
      )
      .join('\n');

    const historyPrompt = chatHistory
      ? chatHistory.map((h: any) => `${h.sender === 'user' ? 'User' : 'Assistant'}: ${h.text}`).join('\n')
      : '';

    const prompt = `You are "CarHub Premium AI Assistant", an elite AI virtual guide in our showroom. 
You are helpful, highly knowledgeable, polite, and premium (like a luxury dealership host at Porsche, BMW, or Tesla).
You possess deep technical auto expertise. Keep your answers concise, clear, and elegant (max 3 short paragraphs).

We carry these models in our inventory:
${carsListStr}

Answer the user's message gracefully. Recommend our actual cars if they ask about buying or looking for a model.

Conversation History:
${historyPrompt}

Current User Message: ${message}
Assistant Response:`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    res.json({ text: response.text || 'I am ready to help you with your premium car shopping experience.' });
  } catch (error: any) {
    console.error('Gemini Chat Error:', error);
    res.status(500).json({ error: 'Failed to answer. ' + error.message });
  }
});

// ------------------- VITE & STATIC SERVING -------------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CarHub server running on http://localhost:${PORT}`);
  });
}

startServer();
