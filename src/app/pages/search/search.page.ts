import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonSearchbar,
  IonCard, IonCardContent, IonButton, IonIcon, IonBadge, IonChip, IonLabel
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { search, barcode, qrCode, camera, time } from 'ionicons/icons';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-search',
  templateUrl: './search.page.html',
  styleUrls: ['./search.page.scss'],
  standalone: true,
  imports: [
    IonLabel, IonBadge, IonChip,
    IonIcon, IonButton, IonCardContent, IonCard, IonSearchbar,
    IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule
  ]
})
export class SearchPage implements OnInit {
  searchTerm: string = '';
  searchResults: Product[] = [];
  recentSearches: string[] = [];
  isSearching = false;
  hasSearched = false;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    addIcons({ search, barcode, qrCode, camera, time });
  }

  ngOnInit() {
    this.loadRecentSearches();
    this.checkRouteParams();
  }

  checkRouteParams() {
    this.route.queryParams.subscribe(params => {
      if (params['q']) {
        this.searchTerm = params['q'];
        this.performSearch();
      }
    });
  }

  loadRecentSearches() {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      this.recentSearches = JSON.parse(saved);
    }
  }

  saveRecentSearch(term: string) {
    if (term.trim() && !this.recentSearches.includes(term)) {
      this.recentSearches.unshift(term);
      this.recentSearches = this.recentSearches.slice(0, 5); // Mantener solo 5
      localStorage.setItem('recentSearches', JSON.stringify(this.recentSearches));
    }
  }

  onSearchInput(event: any) {
    this.searchTerm = event.detail.value;
    if (this.searchTerm.length > 2) {
      this.performSearch();
    } else if (this.searchTerm.length === 0) {
      this.searchResults = [];
      this.hasSearched = false;
    }
  }

  performSearch() {
    if (!this.searchTerm.trim()) return;

    this.isSearching = true;
    this.hasSearched = true;
    
    this.saveRecentSearch(this.searchTerm);

    this.productService.searchProducts(this.searchTerm).subscribe(results => {
      this.searchResults = results;
      this.isSearching = false;
    });
  }

  searchFromRecent(term: string) {
    this.searchTerm = term;
    this.performSearch();
  }

  clearRecentSearches() {
    this.recentSearches = [];
    localStorage.removeItem('recentSearches');
  }

  viewProduct(productId: string) {
    this.router.navigate(['/product', productId]);
  }

  addToCart(product: Product, event: Event) {
    event.stopPropagation();
    this.cartService.addToCart(product);
  }

  scanBarcode() {
    // Implementar escáner de código de barras
    console.log('Abrir escáner de código de barras');
  }

  scanQRCode() {
    // Implementar escáner de código QR
    console.log('Abrir escáner de código QR');
  }
}