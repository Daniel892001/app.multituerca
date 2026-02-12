import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon,
  IonCard, IonCardContent, IonBadge,
  IonButtons,
  IonToast
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  arrowBack, heart, heartOutline, share, cart, star, 
  checkmark, information, car, settings, create, close } from 'ionicons/icons';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { EditableProductFieldComponent, ValidationRule } from '../../components/editable-product-field/editable-product-field.component';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.page.html',
  styleUrls: ['./product-detail.page.scss'],
  standalone: true,
  imports: [
    IonToast,
    IonButtons, IonBadge,
    IonCardContent, IonCard, IonIcon, IonButton, IonContent,
    IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule,
    EditableProductFieldComponent
  ]
})
export class ProductDetailPage implements OnInit {
  product: Product | null = null;
  quantity: number = 1;
  selectedImageIndex: number = 0;
  isFavorite: boolean = false;
  showToast: boolean = false;
  toastMessage: string = '';

  // Edit state management
  isEditing: boolean = false;
  editedFields: {
    name?: string;
    price?: number;
    stock?: number;
  } = {};
  originalValues: {
    name: string;
    price: number;
    stock: number;
  } = { name: '', price: 0, stock: 0 };
  hasUnsavedChanges: boolean = false;
  isSaving: boolean = false;

  // Field editing states
  isEditingName: boolean = false;
  isEditingPrice: boolean = false;
  isEditingStock: boolean = false;

  // Validation rules
  nameValidation: ValidationRule = {
    required: true,
    min: 1,
    max: 200,
    type: 'string'
  };

  priceValidation: ValidationRule = {
    required: true,
    min: 0.01,
    type: 'number'
  };

  stockValidation: ValidationRule = {
    required: true,
    min: 0,
    type: 'integer'
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService
  ) {
    addIcons({share,car,checkmark,close,create,cart,information,arrowBack,heart,heartOutline,star,settings});
  }

  ngOnInit() {
    const productId = this.route.snapshot.paramMap.get('id');
    if (productId) {
      this.loadProduct(productId);
    }
    
    // Add beforeunload event listener to warn about unsaved changes
    window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this));
  }

  ngOnDestroy() {
    // Clean up event listener
    window.removeEventListener('beforeunload', this.handleBeforeUnload.bind(this));
  }

  private handleBeforeUnload(event: BeforeUnloadEvent) {
    if (this.hasUnsavedChanges) {
      event.preventDefault();
      event.returnValue = '¿Estás seguro de que quieres salir? Los cambios no guardados se perderán.';
      return event.returnValue;
    }
    return null;
  }

  loadProduct(id: string) {
    this.productService.getProductById(id).subscribe(product => {
      this.product = product || null;
    });
  }

  goBack() {
    // Check if there are unsaved changes
    if (this.hasUnsavedChanges) {
      const confirmLeave = confirm('¿Estás seguro de que quieres salir? Los cambios no guardados se perderán.');
      if (!confirmLeave) {
        return;
      }
    }
    
    // Navigate back to home page (where products are displayed)
    this.router.navigate(['/tabs/home']);
  }

  selectImage(index: number) {
    this.selectedImageIndex = index;
  }

  increaseQuantity() {
    if (this.product && this.quantity < this.product.stock) {
      this.quantity++;
    }
  }

  decreaseQuantity() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart() {
    if (this.product) {
      this.cartService.addToCart(this.product, this.quantity);
      this.showToastMessage('Producto agregado al carrito');
    }
  }

  buyNow() {
    if (this.product) {
      this.cartService.addToCart(this.product, this.quantity);
      this.router.navigate(['/cart']);
    }
  }

  toggleFavorite() {
    this.isFavorite = !this.isFavorite;
    const message = this.isFavorite ? 'Agregado a favoritos' : 'Removido de favoritos';
    this.showToastMessage(message);
  }

  shareProduct() {
    if (navigator.share && this.product) {
      navigator.share({
        title: this.product.name,
        text: `${this.product.name} - ${this.product.brand}`,
        url: window.location.href
      });
    } else {
      // Fallback para navegadores que no soportan Web Share API
      this.showToastMessage('Enlace copiado al portapapeles');
    }
  }

  private showToastMessage(message: string) {
    this.toastMessage = message;
    this.showToast = true;
  }

  getCompatibilityText(): string {
    if (!this.product) return '';
    return `${this.product.brand} ${this.product.vehicleModel} ${this.product.vehicleYear}`;
  }

  getStockStatus(): { text: string, color: string } {
    if (!this.product) return { text: '', color: '' };
    
    if (this.product.stock === 0) {
      return { text: 'Sin stock', color: 'danger' };
    } else if (this.product.stock < 10) {
      return { text: `Pocas unidades (${this.product.stock})`, color: 'warning' };
    } else {
      return { text: `En stock (${this.product.stock})`, color: 'success' };
    }
  }

  // Admin functionality
  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  editProduct() {
    if (this.product && this.isAdmin()) {
      this.enterEditMode();
    }
  }

  // Edit mode management
  enterEditMode() {
    if (!this.product) return;
    
    this.isEditing = true;
    this.originalValues = {
      name: this.product.name,
      price: this.product.price,
      stock: this.product.stock
    };
    this.editedFields = {};
    this.hasUnsavedChanges = false;
  }

  exitEditMode() {
    this.isEditing = false;
    this.isEditingName = false;
    this.isEditingPrice = false;
    this.isEditingStock = false;
    this.editedFields = {};
    this.hasUnsavedChanges = false;
    this.isSaving = false;
  }

  cancelChanges() {
    if (this.hasUnsavedChanges) {
      // Show confirmation dialog
      const confirmCancel = confirm('¿Estás seguro de que quieres descartar los cambios?');
      if (!confirmCancel) return;
    }
    
    // Revert any changes
    if (this.product) {
      this.product.name = this.originalValues.name;
      this.product.price = this.originalValues.price;
      this.product.stock = this.originalValues.stock;
    }
    
    this.exitEditMode();
    this.showToastMessage('Cambios descartados');
  }

  async saveChanges() {
    if (!this.product || !this.hasUnsavedChanges) {
      this.showToastMessage('No hay cambios para guardar');
      return;
    }
    
    // Validate all changes before saving
    if (!this.validateAllChanges()) {
      this.showToastMessage('Por favor corrige los errores antes de guardar');
      return;
    }
    
    this.isSaving = true;
    let savedSuccessfully = true;
    const failedFields: string[] = [];
    
    try {
      // Save each edited field
      for (const [field, value] of Object.entries(this.editedFields)) {
        if (value !== undefined) {
          try {
            await this.saveField(field as keyof typeof this.editedFields, value);
          } catch (error) {
            console.error(`Error saving ${field}:`, error);
            savedSuccessfully = false;
            failedFields.push(this.getFieldDisplayName(field));
          }
        }
      }
      
      if (savedSuccessfully) {
        this.showToastMessage('Producto actualizado correctamente');
        this.exitEditMode();
      } else {
        this.showToastMessage(`Error actualizando: ${failedFields.join(', ')}`);
        // Don't exit edit mode so user can retry
      }
    } catch (error) {
      console.error('Error saving changes:', error);
      this.showToastMessage('Error al guardar los cambios');
    } finally {
      this.isSaving = false;
    }
  }

  private validateAllChanges(): boolean {
    let isValid = true;
    
    // Validate name if changed
    if (this.editedFields.name !== undefined) {
      if (!this.editedFields.name || this.editedFields.name.trim().length === 0) {
        isValid = false;
      }
      if (this.editedFields.name && this.editedFields.name.length > 200) {
        isValid = false;
      }
    }
    
    // Validate price if changed
    if (this.editedFields.price !== undefined) {
      if (this.editedFields.price <= 0) {
        isValid = false;
      }
    }
    
    // Validate stock if changed
    if (this.editedFields.stock !== undefined) {
      if (this.editedFields.stock < 0 || !Number.isInteger(this.editedFields.stock)) {
        isValid = false;
      }
    }
    
    return isValid;
  }

  private getFieldDisplayName(field: string): string {
    const fieldNames: { [key: string]: string } = {
      'name': 'Nombre',
      'price': 'Precio',
      'stock': 'Stock'
    };
    return fieldNames[field] || field;
  }

  private async saveField(field: 'name' | 'price' | 'stock', value: any): Promise<void> {
    if (!this.product) return;
    
    const oldValue = this.getFieldValue(this.product, field);
    
    try {
      let success = false;
      
      if (field === 'stock') {
        // Use stock-specific method
        const result = await this.productService.updateStockOptimistic(
          this.product.id, 
          value, 
          oldValue
        ).toPromise();
        success = result || false;
      } else {
        // Use general field update method
        const result = await this.productService.updateProductFieldOptimistic(
          this.product.id, 
          field, 
          value, 
          oldValue
        ).toPromise();
        success = result || false;
      }
      
      if (!success) {
        throw new Error(`Failed to update ${field}`);
      }
      
      // Update local product if successful
      switch (field) {
        case 'name':
          this.product.name = value;
          break;
        case 'price':
          this.product.price = value;
          break;
        case 'stock':
          this.product.stock = value;
          break;
      }
    } catch (error) {
      console.error(`Error updating ${field}:`, error);
      throw error;
    }
  }

  private getFieldValue(product: Product, field: string): any {
    switch (field) {
      case 'name': return product.name;
      case 'description': return product.description;
      case 'price': return product.price;
      case 'partNumber': return product.partNumber;
      case 'stock': return product.stock;
      default: return '';
    }
  }

  updateField(field: 'name' | 'price' | 'stock', value: any) {
    this.editedFields[field] = value;
    this.hasUnsavedChanges = true;
  }

  validateChanges(): boolean {
    // Basic validation - will be enhanced in field-specific tasks
    return Object.keys(this.editedFields).length > 0;
  }

  // Field-specific edit handlers
  onStartEditName() {
    this.isEditingName = true;
  }

  onStartEditPrice() {
    this.isEditingPrice = true;
  }

  onStartEditStock() {
    this.isEditingStock = true;
  }

  onSaveName(newName: string) {
    this.updateField('name', newName);
    this.isEditingName = false;
  }

  onSavePrice(newPrice: number) {
    this.updateField('price', newPrice);
    this.isEditingPrice = false;
  }

  onSaveStock(newStock: number) {
    this.updateField('stock', newStock);
    this.isEditingStock = false;
  }

  onCancelEdit(field: 'name' | 'price' | 'stock') {
    switch (field) {
      case 'name':
        this.isEditingName = false;
        break;
      case 'price':
        this.isEditingPrice = false;
        break;
      case 'stock':
        this.isEditingStock = false;
        break;
    }
  }
}