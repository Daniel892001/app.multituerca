import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonCard, 
  IonCardContent, IonButton, IonIcon, IonGrid, IonRow, 
  IonCol, IonSearchbar, IonBadge, IonLabel 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  car, flash, disc, funnel, hardwareChip, carSport, 
  trendingUp, star, chevronForward 
} from 'ionicons/icons';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product, Category } from '../../models/product.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    IonLabel, IonBadge, IonSearchbar, IonCol, IonRow, 
    IonGrid, IonIcon, IonButton, IonCardContent, 
    IonCard, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule
  ]
})
export class HomePage implements OnInit {
  categories: Category[] = [];
  featuredProducts: Product[] = [];
  searchTerm: string = '';

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private router: Router
  ) {
    addIcons({ 
      car, flash, disc, funnel, hardwareChip, carSport, 
      trendingUp, star, chevronForward 
    });
  }

  ngOnInit() {
    this.loadCategories();
    this.loadFeaturedProducts();
  }

  loadCategories() {
    this.productService.getCategories().subscribe(categories => {
      this.categories = categories;
    });
  }

  loadFeaturedProducts() {
    this.productService.getFeaturedProducts(4).subscribe(products => {
      this.featuredProducts = products;
    });
  }

  onSearchChange(event: any) {
    this.searchTerm = event.detail.value;
  }

  performSearch() {
    if (this.searchTerm.trim()) {
      this.router.navigate(['/search'], { 
        queryParams: { q: this.searchTerm } 
      });
    }
  }

  navigateToCategory(categoryId: string) {
    if (categoryId) {
      this.router.navigate(['/catalog'], { 
        queryParams: { category: categoryId } 
      });
    } else {
      this.router.navigate(['/catalog']);
    }
  }

  viewProduct(productId: string, event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    this.router.navigate(['/product', productId]);
  }

  addToCart(product: Product, event: Event) {
    event.stopPropagation();
    this.cartService.addToCart(product);
  }
}