import { Component, OnInit } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, IonBadge } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { home, grid, search, person, cart, settings } from 'ionicons/icons';
import { CartService } from '../services/cart.service';
import { AuthService } from '../services/auth.service';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  standalone: true,
  imports: [IonBadge, IonLabel, IonIcon, IonTabButton, IonTabBar, IonTabs, CommonModule],
})
export class TabsPage implements OnInit {
  cartItemCount$: Observable<number>;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {
    addIcons({ home, grid, search, person, cart, settings });
    this.cartItemCount$ = this.cartService.getCartItemCount();
  }

  ngOnInit() {}

  goToCart() {
    console.log('🔍 goToCart called');
    this.router.navigate(['/cart']);
  }

  goToAdmin() {
    console.log('🔍 goToAdmin called');
    this.router.navigate(['/admin']);
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }
}