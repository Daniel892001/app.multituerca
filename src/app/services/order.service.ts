import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { CartItem, Address } from '../models/product.model';

export interface Order {
  id?: number;
  userId: number;
  items: CartItem[];
  shippingAddress: Address;
  paymentMethod: 'transferencia' | 'efectivo';
  subtotal: number;
  shippingCost: number;
  total: number;
  status: 'pendiente' | 'confirmado' | 'enviado' | 'entregado' | 'cancelado';
  createdAt?: Date;
  updatedAt?: Date;
}

interface OrderResponse {
  success: boolean;
  message: string;
  data?: {
    order: Order;
  };
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = `${environment.apiUrl}/orders`;

  constructor(private http: HttpClient) {}

  // Crear un nuevo pedido
  createOrder(orderData: {
    items: CartItem[];
    shippingAddress: Address;
    paymentMethod: 'transferencia' | 'efectivo';
    subtotal: number;
    shippingCost: number;
    total: number;
  }): Observable<OrderResponse> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    
    return this.http.post<OrderResponse>(this.apiUrl, orderData, { headers })
      .pipe(catchError(this.handleError));
  }

  // Obtener pedidos del usuario actual
  getUserOrders(): Observable<{success: boolean; data: {orders: Order[]}}> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    
    return this.http.get<{success: boolean; data: {orders: Order[]}}>(`${this.apiUrl}/user`, { headers })
      .pipe(catchError(this.handleError));
  }

  // Obtener todos los pedidos (para administradores)
  getAllOrders(): Observable<{success: boolean; data: {orders: Order[]}}> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    
    return this.http.get<{success: boolean; data: {orders: Order[]}}>(`${this.apiUrl}/admin`, { headers })
      .pipe(catchError(this.handleError));
  }

  // Actualizar estado del pedido (para administradores)
  updateOrderStatus(orderId: number, status: Order['status']): Observable<OrderResponse> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    
    return this.http.patch<OrderResponse>(`${this.apiUrl}/${orderId}/status`, { status }, { headers })
      .pipe(catchError(this.handleError));
  }

  // Obtener detalles de un pedido específico
  getOrderById(orderId: number): Observable<{success: boolean; data: {order: Order}}> {
    const token = localStorage.getItem('authToken');
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    
    return this.http.get<{success: boolean; data: {order: Order}}>(`${this.apiUrl}/${orderId}`, { headers })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    console.error('Error en OrderService:', error);

    let errorMessage = 'Error de conexión';

    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    return throwError(() => new Error(errorMessage));
  }
}