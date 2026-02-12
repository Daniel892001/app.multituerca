export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  brand: string;
  vehicleModel: string;
  vehicleYear: string;
  partNumber: string;
  stock: number;
  images: string[];
  qrCode?: string;
  barcode?: string;
  specifications: { [key: string]: string };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  parentId?: string;
}

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: string;
}

export interface CartItem {
  id?: number;
  product?: Product;
  productId?: number;
  productName: string;
  quantity: number;
  price: number;
  totalPrice: number;
}

// Interface for local cart items (with Product object)
export interface LocalCartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id?: number | string;
  orderNumber?: string;
  userId: number | string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: Date | string;
  updatedAt?: Date | string;
  shippingAddress: Address;
  paymentMethod: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: 'customer' | 'admin';
  addresses: Address[];
  createdAt: Date;
}

// API Response Interfaces
export interface OrderResponse {
  success: boolean;
  data?: {
    orders?: Order[];
    order?: Order;
  };
  message?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
}