import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonCard, 
  IonCardContent, IonButton, IonIcon, IonSearchbar, 
  IonBadge, IonLabel, IonSpinner, IonChip, IonButtons, IonBackButton
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  search, funnel, close, arrowBack
} from 'ionicons/icons';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-catalog',
  templateUrl: './catalog.page.html',
  styleUrls: ['./catalog.page.scss'],
  standalone: true,
  imports: [
    IonBackButton, IonButtons, IonChip, IonSpinner, IonBadge, 
    IonSearchbar, IonIcon, IonButton, IonCardContent, 
    IonCard, IonContent, IonHeader, IonTitle, IonToolbar, 
    IonLabel, CommonModule, FormsModule
  ]
})
export class CatalogPage implements OnInit {
  products: Product[] = [];
  searchTerm: string = '';
  categoryId: string | null = null;
  categoryName: string = '';
  isLoading: boolean = true;
  currentPage: number = 1;
  totalPages: number = 1;
  limit: number = 20;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    addIcons({ search, funnel, close, arrowBack });
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.categoryId = params['category'] || null;
      this.searchTerm = params['q'] || '';
      this.currentPage = parseInt(params['page']) || 1;
      
      this.loadProducts();
    });
  }

  loadProducts() {
    this.isLoading = true;
    
    if (this.searchTerm) {
      // Búsqueda
      const filters = this.categoryId ? { categoryId: this.categoryId } : {};
      this.productService.searchProducts(this.searchTerm, filters).subscribe({
        next: (products) => {
          this.products = products;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error buscando productos:', error);
          this.products = [];
          this.isLoading = false;
        }
      });
    } else if (this.categoryId) {
      // Productos por categoría
      this.productService.getProductsByCategory(this.categoryId, this.currentPage, this.limit).subscribe({
        next: (products) => {
          this.products = products;
          this.setCategoryName(parseInt(this.categoryId!));
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error obteniendo productos por categoría:', error);
          this.products = [];
          this.isLoading = false;
        }
      });
    } else {
      // Todos los productos
      this.productService.getProducts({}, this.currentPage, this.limit).subscribe({
        next: (products) => {
          this.products = products;
          this.categoryName = 'Todos los productos';
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error obteniendo productos:', error);
          this.products = [];
          this.isLoading = false;
        }
      });
    }
  }

  setCategoryName(categoryId: number) {
    const categoryNames: { [key: number]: string } = {
      1: 'Motor',
      2: 'Frenos',
      3: 'Suspensión',
      4: 'Filtros',
      5: 'Eléctrico',
      6: 'Carrocería'
    };
    
    this.categoryName = categoryNames[categoryId] || 'Categoría';
  }

  onSearchChange(event: any) {
    this.searchTerm = event.detail.value;
  }

  performSearch() {
    if (this.searchTerm.trim()) {
      this.currentPage = 1;
      this.updateUrl();
      this.loadProducts();
    }
  }

  clearCategoryFilter() {
    this.categoryId = null;
    this.categoryName = '';
    this.currentPage = 1;
    this.updateUrl();
    this.loadProducts();
  }

  clearFilters() {
    this.searchTerm = '';
    this.categoryId = null;
    this.categoryName = '';
    this.currentPage = 1;
    this.updateUrl();
    this.loadProducts();
  }

  loadPage(page: number) {
    this.currentPage = page;
    this.updateUrl();
    this.loadProducts();
  }

  updateUrl() {
    const queryParams: any = {};
    
    if (this.categoryId) queryParams.category = this.categoryId;
    if (this.searchTerm) queryParams.q = this.searchTerm;
    if (this.currentPage > 1) queryParams.page = this.currentPage;
    
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge'
    });
  }

  viewProduct(productId: string) {
    this.router.navigate(['/product', productId]);
  }

  addToCart(product: Product, event: Event) {
    event.stopPropagation();
    if (product.stock > 0) {
      this.cartService.addToCart(product);
    }
  }

  onImageError(event: any) {
    console.log('Image failed to load:', event.target.src);
    console.log('Switching to placeholder image');
    event.target.src = 'assets/images/placeholder.svg';
  }

  onImageLoad(event: any) {
    console.log('Image loaded successfully:', event.target.src);
  }
}