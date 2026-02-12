import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon,
  IonCard, IonCardContent, IonItem, IonLabel, IonInput,
  IonSelect, IonSelectOption,
  IonGrid, IonRow, IonCol, IonButtons, IonBackButton,
  IonToast, IonSpinner
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  arrowBack, location, card, cash, checkmarkCircle, 
  car, home, business 
} from 'ionicons/icons';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { LocalCartItem, Address } from '../../models/product.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss'],
  standalone: true,
  imports: [
    IonSpinner, IonToast, IonBackButton,
    IonButtons, IonCol, IonRow, IonGrid,
    IonSelectOption, IonSelect, IonInput, IonLabel, IonItem,
    IonCardContent, IonCard, IonIcon, IonButton, IonContent, IonHeader,
    IonTitle, IonToolbar, CommonModule, FormsModule
  ]
})
export class CheckoutPage implements OnInit {
  cartItems$: Observable<LocalCartItem[]>;
  cartTotal$: Observable<number>;
  
  currentStep = 'shipping'; // shipping, review
  
  // Datos de envío
  shippingAddress: Address = {
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'México'
  };
  
  // Método de pago
  paymentMethod = 'transferencia';
  
  // Estados
  isProcessing = false;
  showToast = false;
  toastMessage = '';

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private orderService: OrderService,
    private router: Router
  ) {
    addIcons({ 
      arrowBack, location, card, cash, checkmarkCircle, 
      car, home, business 
    });
    
    this.cartItems$ = this.cartService.getCartItems();
    this.cartTotal$ = this.cartService.getCartTotal();
  }

  ngOnInit() {
    // Verificar si hay items en el carrito
    this.cartItems$.subscribe(items => {
      if (items.length === 0) {
        this.router.navigate(['/cart']);
      }
    });
  }

  goBack() {
    this.router.navigate(['/cart']);
  }

  nextStep() {
    if (this.currentStep === 'shipping') {
      if (this.validateShipping()) {
        this.currentStep = 'review';
      }
    }
  }

  previousStep() {
    if (this.currentStep === 'review') {
      this.currentStep = 'shipping';
    }
  }

  validateShipping(): boolean {
    if (!this.shippingAddress.street.trim()) {
      this.showToastMessage('Por favor ingresa la dirección');
      return false;
    }
    if (!this.shippingAddress.city.trim()) {
      this.showToastMessage('Por favor ingresa la ciudad');
      return false;
    }
    if (!this.shippingAddress.zipCode.trim()) {
      this.showToastMessage('Por favor ingresa la fecha');
      return false;
    }
    if (!this.paymentMethod) {
      this.showToastMessage('Por favor selecciona un método de pago');
      return false;
    }
    return true;
  }

  processOrder() {
    this.isProcessing = true;
    
    // Simular procesamiento del pedido
    setTimeout(() => {
      try {
        // Obtener datos del carrito (versión simplificada)
        let cartItems: any[] = [];
        let cartTotal = 0;
        
        // Intentar obtener datos del carrito
        this.cartItems$.subscribe(items => {
          cartItems = items;
        }).unsubscribe();
        
        this.cartTotal$.subscribe(total => {
          cartTotal = total;
        }).unsubscribe();
        
        const shippingCost = this.getShippingCost();
        const totalAmount = cartTotal + shippingCost;

        // Crear el pedido con el método de pago
        const orderData = {
          items: cartItems,
          shippingAddress: this.shippingAddress,
          paymentMethod: this.paymentMethod,
          subtotal: cartTotal,
          shippingCost: shippingCost,
          total: totalAmount
        };

        console.log('📦 Datos del pedido a enviar:', orderData);
        
        // Guardar en localStorage temporalmente
        const existingOrders = JSON.parse(localStorage.getItem('tempOrders') || '[]');
        const newOrder = {
          id: Date.now(),
          ...orderData,
          status: 'pendiente',
          createdAt: new Date().toISOString()
        };
        existingOrders.push(newOrder);
        localStorage.setItem('tempOrders', JSON.stringify(existingOrders));
        
        // Limpiar carrito
        this.cartService.clearCart();
        
        this.isProcessing = false;
        this.showToastMessage('¡Pedido realizado exitosamente!');
        
        // Redirigir a órdenes después de un momento
        setTimeout(() => {
          this.router.navigate(['/orders']);
        }, 2000);
        
      } catch (error: any) {
        this.isProcessing = false;
        console.error('Error procesando pedido:', error);
        this.showToastMessage('Error al procesar el pedido. Intenta nuevamente.');
      }
    }, 2000); // Simular 2 segundos de procesamiento
  }

  getShippingCost(): number {
    // Lógica de cálculo de envío
    return 15; // Costo fijo por ahora
  }

  getTotalWithShipping(cartTotal: number): number {
    return cartTotal + this.getShippingCost();
  }

  private showToastMessage(message: string) {
    this.toastMessage = message;
    this.showToast = true;
    
    // Forzar detección de cambios
    setTimeout(() => {
      this.showToast = true;
    }, 100);
  }

  onToastDismiss() {
    this.showToast = false;
  }
}