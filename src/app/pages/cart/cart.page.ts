import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon,
  IonCard, IonCardContent, IonItem, IonList, IonItemSliding,
  IonItemOptions, IonItemOption, IonButtons, IonBackButton, IonNote
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  arrowBack, trash, add, remove, cart, checkmarkCircle,
  bagCheck, storefront
} from 'ionicons/icons';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { LocalCartItem } from '../../models/product.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: true,
  imports: [
    IonNote, IonBackButton, IonButtons, IonItemOption, IonItemOptions, IonItemSliding,
    IonList, IonItem, IonCardContent, IonCard, IonIcon,
    IonButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule
  ]
})
export class CartPage implements OnInit {
  cartItems$: Observable<LocalCartItem[]>;
  cartTotal$: Observable<number>;
  cartItems: LocalCartItem[] = [];
  cartTotal: number = 0;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {
    addIcons({
      arrowBack, trash, add, remove, cart, checkmarkCircle,
      bagCheck, storefront
    });

    this.cartItems$ = this.cartService.getCartItems();
    this.cartTotal$ = this.cartService.getCartTotal();
  }

  ngOnInit() {
    this.cartItems$.subscribe(items => {
      this.cartItems = items;
    });

    this.cartTotal$.subscribe(total => {
      this.cartTotal = total;
    });
  }

  goBack() {
    this.router.navigate(['/tabs/home']);
  }

  updateQuantity(productId: string, newQuantity: number) {
    this.cartService.updateQuantity(productId, newQuantity);
  }

  increaseQuantity(item: LocalCartItem) {
    if (item.quantity < item.product.stock) {
      this.updateQuantity(item.product.id, item.quantity + 1);
    }
  }

  decreaseQuantity(item: LocalCartItem) {
    if (item.quantity > 1) {
      this.updateQuantity(item.product.id, item.quantity - 1);
    }
  }

  removeItem(productId: string) {
    this.cartService.removeFromCart(productId);
  }

  clearCart() {
    this.cartService.clearCart();
  }

  continueShopping() {
    this.router.navigate(['/tabs/catalog']);
  }

  proceedToCheckout() {
    if (!this.authService.isAuthenticated()) {
      // Redirigir al login si no está autenticado
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: '/checkout' }
      });
    } else {
      this.router.navigate(['/checkout']);
    }
  }

  viewProduct(productId: string) {
    this.router.navigate(['/product', productId]);
  }

  getItemSubtotal(item: LocalCartItem): number {
    return item.product.price * item.quantity;
  }

  getTotalItems(): number {
    return this.cartItems.reduce((total, item) => total + item.quantity, 0);
  }

  getShippingCost(): number {
    // Envío gratis para compras mayores a $100
    return this.cartTotal >= 100 ? 0 : 15;
  }

  getFinalTotal(): number {
    return this.cartTotal + this.getShippingCost();
  }
}