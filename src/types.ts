export interface CarSpecs {
  engine: string;
  horsepower: number;
  range_or_mileage: string;
  acceleration: string;
  topSpeed: string;
  seats: number;
}

export interface Car {
  id: string;
  brand: string;
  name: string;
  type: 'EV' | 'Hybrid' | 'Petrol' | 'Diesel';
  transmission: 'Automatic' | 'Manual';
  price: number;
  image: string;
  images: string[];
  specs: CarSpecs;
  features: string[];
  rating: number;
  reviewsCount: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  carId: string;
  carName: string;
  carImage: string;
  date: string;
  timeSlot: string;
  city: string;
  dealer: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
}

export interface Review {
  id: string;
  carId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  date: string;
}

export interface ChatHistoryItem {
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}
