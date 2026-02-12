import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon,
  IonCard, IonCardContent, IonBadge, IonLabel,
  IonButtons, IonBackButton, IonSegment,
  IonSegmentButton, IonRefresher, IonRefresherContent, IonNote,
  IonSpinner
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  arrowBack, time, checkmarkCircle, car, cube,
  receipt, refresh, eye, alertCircle, storefront } from 'ionicons/icons';
import { Order, OrderResponse } from '../../models/product.model';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.page.html',
  styleUrls: ['./orders.page.scss'],
  standalone: true,
  imports: [
    IonLabel, IonNote, IonRefresherContent, IonRefresher, IonSegmentButton, IonSegment,
    IonBackButton, IonButtons, IonBadge,
    IonCardContent, IonCard, IonIcon, IonButton,
    IonContent, IonHeader, IonTitle, IonToolbar, IonSpinner, CommonModule, FormsModule
  ]
})
export class OrdersPage implements OnInit {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  selectedStatus = 'all';
  isLoading = false;
  errorMessage = '';

  constructor(
    private router: Router,
    private orderService: OrderService
  ) {
    addIcons({alertCircle,refresh,eye,receipt,storefront,arrowBack,time,checkmarkCircle,car,cube});
  }

  ngOnInit() {
    this.loadOrders();
  }

  async loadOrders() {
    this.isLoading = true;
    this.errorMessage = '';
    
    try {
      const response = await this.orderService.getUserOrders().toPromise();
      
      if (response?.success && response.data?.orders) {
        // Mapear los datos del backend al formato esperado por el frontend
        this.orders = response.data.orders.map(order => ({
          id: order.id?.toString() || 'unknown',
          userId: order.userId?.toString() || '',
          items: order.items || [],
          total: order.total || 0,
          status: order.status as 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled',
          createdAt: order.createdAt ? new Date(order.createdAt) : new Date(),
          shippingAddress: order.shippingAddress || { street: '', city: '', state: '', zipCode: '', country: '' },
          paymentMethod: order.paymentMethod || 'No especificado'
        }));
      } else {
        this.orders = [];
      }
      
      this.filterOrders();
      
    } catch (error) {
      console.error('Error cargando pedidos:', error);
      this.errorMessage = 'Error al cargar los pedidos. Intenta nuevamente.';
      this.orders = [];
      this.filteredOrders = [];
    } finally {
      this.isLoading = false;
    }
  }

  filterOrders() {
    if (this.selectedStatus === 'all') {
      this.filteredOrders = this.orders;
    } else {
      this.filteredOrders = this.orders.filter(order => order.status === this.selectedStatus);
    }
  }

  onStatusChange() {
    this.filterOrders();
  }

  goBack() {
    this.router.navigate(['/tabs/profile']);
  }

  async viewOrderDetail(orderId: string | number) {
    try {
      this.isLoading = true;
      const id = typeof orderId === 'string' ? parseInt(orderId) : orderId;
      const response = await this.orderService.getOrderById(id).toPromise();
      
      if (response?.success && response.data?.order) {
        // Por ahora mostraremos un alert con los detalles
        // En el futuro se puede crear un modal o página dedicada
        const order = response.data.order;
        const itemsList = order.items?.map(item => 
          `• ${item.productName || 'Producto'} (x${item.quantity || 0}) - $${item.totalPrice || item.price || 0}`
        ).join('\n') || 'Sin productos';
        
        const createdAtDate = order.createdAt ? new Date(order.createdAt) : new Date();
        const orderDetails = `
Pedido: ${order.id || orderId}
Fecha: ${createdAtDate.toLocaleDateString('es-MX')}
Estado: ${this.getStatusInfo(order.status || 'pending').text}
Total: $${order.total || 0}
Pago: ${order.paymentMethod || 'No especificado'}
Dirección: ${order.shippingAddress?.street || 'No especificada'}, ${order.shippingAddress?.city || ''}

Productos:
${itemsList}
        `;
        
        alert(orderDetails);
      } else {
        alert('No se pudieron cargar los detalles del pedido');
      }
    } catch (error) {
      console.error('Error obteniendo detalles del pedido:', error);
      alert('Error al cargar los detalles del pedido');
    } finally {
      this.isLoading = false;
    }
  }

  reorderItems(orderId: string | number) {
    // Reordenar productos del pedido
    console.log('Reordenar pedido:', orderId);
  }

  trackOrder(orderId: string | number) {
    // Rastrear pedido
    console.log('Rastrear pedido:', orderId);
  }

  doRefresh(event: any) {
    this.loadOrders();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  getStatusInfo(status: string): { text: string, color: string, icon: string } {
    switch (status) {
      case 'pending':
        return { text: 'Pendiente', color: 'warning', icon: 'time' };
      case 'confirmed':
        return { text: 'Confirmado', color: 'primary', icon: 'checkmark-circle' };
      case 'shipped':
        return { text: 'Enviado', color: 'secondary', icon: 'car' };
      case 'delivered':
        return { text: 'Entregado', color: 'success', icon: 'cube' };
      case 'cancelled':
        return { text: 'Cancelado', color: 'danger', icon: 'close-circle' };
      default:
        return { text: 'Desconocido', color: 'medium', icon: 'help' };
    }
  }

  getOrderCount(status: string): number {
    if (status === 'all') {
      return this.orders.length;
    }
    return this.orders.filter(order => order.status === status).length;
  }

  formatDate(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(dateObj);
  }
}