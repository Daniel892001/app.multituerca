import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of, catchError, map } from 'rxjs';
import { Product, Category, Vehicle } from '../models/product.model';
import { environment } from '../../environments/environment';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly apiUrl = environment.apiUrl;
  private productsSubject = new BehaviorSubject<Product[]>([]);
  public products$ = this.productsSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Obtiene todos los productos con filtros y paginación
   */
  getProducts(filters?: any, page: number = 1, limit: number = 20): Observable<Product[]> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    if (filters) {
      if (filters.categoryId) params = params.set('categoryId', filters.categoryId);
      if (filters.search) params = params.set('search', filters.search);
      if (filters.minPrice) params = params.set('minPrice', filters.minPrice);
      if (filters.maxPrice) params = params.set('maxPrice', filters.maxPrice);
      if (filters.inStock) params = params.set('inStock', 'true');
    }

    return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/products`, { params })
      .pipe(
        map(response => {
          const products = this.transformProducts(response.data);
          this.productsSubject.next(products);
          return products;
        }),
        catchError(error => {
          console.error('Error obteniendo productos:', error);
          return of([]);
        })
      );
  }

  /**
   * Obtiene productos destacados
   */
  getFeaturedProducts(limit: number = 10): Observable<Product[]> {
    const params = new HttpParams().set('limit', limit.toString());
    
    return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/products/featured`, { params })
      .pipe(
        map(response => this.transformProducts(response.data)),
        catchError(error => {
          console.error('Error obteniendo productos destacados:', error);
          return of([]);
        })
      );
  }

  /**
   * Obtiene un producto por ID
   */
  getProductById(id: string): Observable<Product | undefined> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/products/${id}`)
      .pipe(
        map(response => this.transformProduct(response.data)),
        catchError(error => {
          console.error('Error obteniendo producto por ID:', error);
          return of(undefined);
        })
      );
  }

  /**
   * Busca productos por texto
   */
  searchProducts(query: string, filters?: any): Observable<Product[]> {
    let params = new HttpParams().set('q', query);

    if (filters) {
      if (filters.categoryId) params = params.set('categoryId', filters.categoryId);
      if (filters.minPrice) params = params.set('minPrice', filters.minPrice);
      if (filters.maxPrice) params = params.set('maxPrice', filters.maxPrice);
      if (filters.inStock) params = params.set('inStock', 'true');
    }

    return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/products/search`, { params })
      .pipe(
        map(response => this.transformProducts(response.data)),
        catchError(error => {
          console.error('Error buscando productos:', error);
          return of([]);
        })
      );
  }

  /**
   * Obtiene categorías con iconos
   */
  getCategories(): Observable<Category[]> {
    return this.http.get<ApiResponse<Category[]>>(`${this.apiUrl}/categories/with-icons`)
      .pipe(
        map(response => response.data),
        catchError(error => {
          console.error('Error obteniendo categorías:', error);
          return of([]);
        })
      );
  }

  /**
   * Obtiene productos por categoría
   */
  getProductsByCategory(categoryId: string, page: number = 1, limit: number = 20): Observable<Product[]> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/products/category/${categoryId}`, { params })
      .pipe(
        map(response => this.transformProducts(response.data)),
        catchError(error => {
          console.error('Error obteniendo productos por categoría:', error);
          return of([]);
        })
      );
  }

  /**
   * Actualiza el stock de un producto
   */
  updateStock(productId: string, newStock: number): Observable<boolean> {
    const body = { stock: newStock };
    
    return this.http.patch<ApiResponse<any>>(`${this.apiUrl}/products/${productId}/stock`, body)
      .pipe(
        map(response => response.success),
        catchError(error => {
          console.error('Error actualizando stock:', error);
          return of(false);
        })
      );
  }

  /**
   * Transforma un producto de la API al formato del frontend
   */
  private transformProduct(apiProduct: any): Product {
    const imageUrl = apiProduct.imageUrl;
    console.log('Transforming product:', apiProduct.name, 'Image URL:', imageUrl);
    
    return {
      id: apiProduct.id?.toString() || '',
      name: apiProduct.name || '',
      description: apiProduct.description || '',
      price: apiProduct.price || 0,
      category: apiProduct.categoryName || '',
      brand: apiProduct.brand || '',
      vehicleModel: apiProduct.vehicleModel || '',
      vehicleYear: apiProduct.vehicleYear || '',
      partNumber: apiProduct.sku || '',
      stock: apiProduct.stock || 0,
      images: apiProduct.imageUrl ? [apiProduct.imageUrl] : ['assets/images/placeholder.svg'],
      specifications: apiProduct.specifications || {},
      isActive: apiProduct.isActive !== false,
      createdAt: apiProduct.createdAt ? new Date(apiProduct.createdAt) : new Date(),
      updatedAt: apiProduct.updatedAt ? new Date(apiProduct.updatedAt) : new Date()
    };
  }

  /**
   * Transforma un array de productos de la API
   */
  private transformProducts(apiProducts: any[]): Product[] {
    return apiProducts.map(product => this.transformProduct(product));
  }

  // Métodos para administración
  
  /**
   * Actualiza un producto completo (admin)
   */
  updateProduct(id: string, updates: Partial<Product>): Observable<Product | null> {
    const body = {
      name: updates.name,
      description: updates.description,
      price: updates.price,
      stock: updates.stock,
      sku: updates.partNumber,
      categoryId: updates.category ? parseInt(updates.category) : undefined
    };
    
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/products/${id}`, body)
      .pipe(
        map(response => response.success ? this.transformProduct(response.data) : null),
        catchError(error => {
          console.error('Error actualizando producto:', error);
          return of(null);
        })
      );
  }

  /**
   * Actualiza múltiples campos de un producto
   */
  updateProductField(id: string, field: string, value: any): Observable<boolean> {
    const updates: any = {};
    
    // Mapear campos del frontend a campos del backend
    switch (field) {
      case 'name':
        updates.name = value;
        break;
      case 'description':
        updates.description = value;
        break;
      case 'price':
        updates.price = parseFloat(value);
        break;
      case 'partNumber':
        updates.sku = value;
        break;
      default:
        console.warn(`Campo no reconocido: ${field}`);
        return of(false);
    }
    
    return this.updateProduct(id, updates).pipe(
      map(result => result !== null)
    );
  }

  /**
   * Agrega un nuevo producto (admin)
   */
  addProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Observable<Product | null> {
    const body = {
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      sku: product.partNumber,
      categoryId: product.category ? parseInt(product.category) : undefined,
      brand: product.brand,
      vehicleModel: product.vehicleModel,
      vehicleYear: product.vehicleYear,
      isActive: product.isActive
    };
    
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/products`, body)
      .pipe(
        map(response => response.success ? this.transformProduct(response.data) : null),
        catchError(error => {
          console.error('Error agregando producto:', error);
          return of(null);
        })
      );
  }

  /**
   * Elimina un producto (admin)
   */
  deleteProduct(id: string): Observable<boolean> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/products/${id}`)
      .pipe(
        map(response => response.success),
        catchError(error => {
          console.error('Error eliminando producto:', error);
          return of(false);
        })
      );
  }

  /**
   * Obtiene productos con paginación para administración
   */
  getProductsForAdmin(page: number = 1, limit: number = 10, filters?: {
    search?: string;
    categoryId?: string;
    status?: 'active' | 'inactive' | '';
  }): Observable<{products: Product[], total: number, hasMore: boolean}> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString())
      .set('admin', 'true'); // Indicar que es para admin

    if (filters) {
      if (filters.search) params = params.set('search', filters.search);
      if (filters.categoryId) params = params.set('categoryId', filters.categoryId);
      if (filters.status) params = params.set('status', filters.status);
    }

    return this.http.get<ApiResponse<{products: any[], total: number}>>(`${this.apiUrl}/products`, { params })
      .pipe(
        map(response => {
          if (response.success) {
            const products = this.transformProducts(response.data.products || response.data);
            const total = response.data.total || products.length;
            const hasMore = (page * limit) < total;
            
            return { products, total, hasMore };
          }
          return { products: [], total: 0, hasMore: false };
        }),
        catchError(error => {
          console.error('Error obteniendo productos para admin:', error);
          return of({ products: [], total: 0, hasMore: false });
        })
      );
  }

  /**
   * Actualiza el stock con optimistic updates
   */
  updateStockOptimistic(productId: string, newStock: number, oldStock: number): Observable<boolean> {
    // Actualizar inmediatamente en el estado local
    const currentProducts = this.productsSubject.value;
    const updatedProducts = currentProducts.map(product => 
      product.id === productId ? { ...product, stock: newStock } : product
    );
    this.productsSubject.next(updatedProducts);

    // Hacer la llamada al servidor
    return this.updateStock(productId, newStock).pipe(
      catchError(error => {
        // Si falla, revertir el cambio
        const revertedProducts = currentProducts.map(product => 
          product.id === productId ? { ...product, stock: oldStock } : product
        );
        this.productsSubject.next(revertedProducts);
        console.error('Error actualizando stock, revirtiendo cambio:', error);
        return of(false);
      })
    );
  }

  /**
   * Actualiza un campo específico con optimistic updates
   */
  updateProductFieldOptimistic(productId: string, field: string, newValue: any, oldValue: any): Observable<boolean> {
    // Actualizar inmediatamente en el estado local
    const currentProducts = this.productsSubject.value;
    const updatedProducts = currentProducts.map(product => {
      if (product.id === productId) {
        const updated = { ...product };
        switch (field) {
          case 'name':
            updated.name = newValue;
            break;
          case 'description':
            updated.description = newValue;
            break;
          case 'price':
            updated.price = newValue;
            break;
          case 'partNumber':
            updated.partNumber = newValue;
            break;
        }
        return updated;
      }
      return product;
    });
    this.productsSubject.next(updatedProducts);

    // Hacer la llamada al servidor
    return this.updateProductField(productId, field, newValue).pipe(
      catchError(error => {
        // Si falla, revertir el cambio
        const revertedProducts = currentProducts.map(product => {
          if (product.id === productId) {
            const reverted = { ...product };
            switch (field) {
              case 'name':
                reverted.name = oldValue;
                break;
              case 'description':
                reverted.description = oldValue;
                break;
              case 'price':
                reverted.price = oldValue;
                break;
              case 'partNumber':
                reverted.partNumber = oldValue;
                break;
            }
            return reverted;
          }
          return product;
        });
        this.productsSubject.next(revertedProducts);
        console.error(`Error actualizando ${field}, revirtiendo cambio:`, error);
        return of(false);
      })
    );
  }

  /**
   * Obtiene marcas disponibles
   */
  getBrands(): Observable<{id: number, name: string}[]> {
    return this.http.get<ApiResponse<{id: number, name: string}[]>>(`${this.apiUrl}/brands`)
      .pipe(
        map(response => response.success ? response.data : []),
        catchError(error => {
          console.error('Error obteniendo marcas:', error);
          // Devolver marcas de ejemplo si falla
          return of([
            { id: 1, name: 'Toyota' },
            { id: 2, name: 'Chevrolet' },
            { id: 3, name: 'Ford' },
            { id: 4, name: 'Nissan' },
            { id: 5, name: 'Hyundai' }
          ]);
        })
      );
  }
}