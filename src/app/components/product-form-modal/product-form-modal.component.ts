import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonButtons,
  IonIcon, IonItem, IonLabel, IonInput, IonTextarea, IonSelect,
  IonSelectOption, IonCheckbox, IonGrid, IonRow, IonCol, IonCard,
  IonCardContent, IonSpinner, IonToast
} from '@ionic/angular/standalone';
import { ModalController, ToastController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { close, save, image, pricetag, business, cube } from 'ionicons/icons';
import { ProductService } from '../../services/product.service';
import { Product, Category } from '../../models/product.model';

interface Brand {
  id: string;
  name: string;
  isActive: boolean;
}

@Component({
  selector: 'app-product-form-modal',
  templateUrl: './product-form-modal.component.html',
  styleUrls: ['./product-form-modal.component.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonButtons,
    IonIcon, IonItem, IonLabel, IonInput, IonTextarea, IonSelect,
    IonSelectOption, IonCheckbox, IonGrid, IonRow, IonCol, IonCard,
    IonCardContent, IonSpinner, IonToast
  ]
})
export class ProductFormModalComponent implements OnInit {
  @Input() product?: Product;
  @Input() isEdit: boolean = false;

  productForm: FormGroup;
  categories: Category[] = [];
  brands: Brand[] = [];
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  isLoading = false;
  showToast = false;
  toastMessage = '';
  toastColor = 'success';

  constructor(
    private modalController: ModalController,
    private toastController: ToastController,
    private formBuilder: FormBuilder,
    private productService: ProductService
  ) {
    addIcons({ close, save, image, pricetag, business, cube });
    
    this.productForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      partNumber: ['', [Validators.required, Validators.minLength(3)]],
      price: [0, [Validators.required, Validators.min(0.01)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      category: ['', [Validators.required]],
      brand: ['', [Validators.required]],
      vehicleModel: ['', [Validators.required]],
      vehicleYear: ['', [Validators.required]],
      isActive: [true]
    });
  }

  ngOnInit() {
    this.loadCategories();
    this.loadBrands();
    
    if (this.isEdit && this.product) {
      this.populateForm();
    } else {
      this.generateSKU();
    }
  }

  loadCategories() {
    this.productService.getCategories().subscribe(categories => {
      this.categories = categories;
    });
  }

  loadBrands() {
    // Por ahora usamos datos de muestra hasta implementar el servicio de marcas
    this.brands = [
      { id: '1', name: 'Toyota', isActive: true },
      { id: '2', name: 'Chevrolet', isActive: true },
      { id: '3', name: 'Ford', isActive: true },
      { id: '4', name: 'Nissan', isActive: true },
      { id: '5', name: 'Hyundai', isActive: true },
      { id: '6', name: 'Bosch', isActive: true },
      { id: '7', name: 'NGK', isActive: true },
      { id: '8', name: 'Mobil', isActive: true }
    ];
  }

  populateForm() {
    if (this.product) {
      this.productForm.patchValue({
        name: this.product.name,
        description: this.product.description,
        partNumber: this.product.partNumber,
        price: this.product.price,
        stock: this.product.stock,
        category: this.product.category,
        brand: this.product.brand,
        vehicleModel: this.product.vehicleModel,
        vehicleYear: this.product.vehicleYear,
        isActive: this.product.isActive
      });
      
      if (this.product.images && this.product.images.length > 0) {
        this.imagePreview = this.product.images[0];
      }
    }
  }

  generateSKU() {
    // Generar código de parte automático basado en timestamp
    const timestamp = Date.now().toString().slice(-6);
    const randomStr = Math.random().toString(36).substring(2, 5).toUpperCase();
    this.productForm.patchValue({
      partNumber: `PRD-${randomStr}-${timestamp}`
    });
  }

  onImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedImage = file;
      
      // Crear preview de la imagen
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  async onSubmit() {
    if (this.productForm.valid) {
      this.isLoading = true;
      
      try {
        const formData = this.productForm.value;
        
        // Simular guardado en base de datos
        await this.saveProduct(formData);
        
        this.showToastMessage('Producto guardado exitosamente', 'success');
        
        // Cerrar modal después de un breve delay
        setTimeout(() => {
          this.dismiss(true);
        }, 1500);
        
      } catch (error) {
        console.error('Error guardando producto:', error);
        this.showToastMessage('Error al guardar el producto', 'danger');
      } finally {
        this.isLoading = false;
      }
    } else {
      this.markFormGroupTouched();
      this.showToastMessage('Por favor completa todos los campos requeridos', 'warning');
    }
  }

  async saveProduct(productData: any) {
    // Preparar los datos del producto según el modelo existente
    const productToSave = {
      name: productData.name,
      description: productData.description,
      price: productData.price,
      category: productData.category,
      brand: productData.brand,
      vehicleModel: productData.vehicleModel,
      vehicleYear: productData.vehicleYear,
      partNumber: productData.partNumber,
      stock: productData.stock,
      images: this.selectedImage ? [this.imagePreview || ''] : [],
      specifications: {},
      isActive: productData.isActive
    };

    if (this.isEdit && this.product) {
      // Actualizar producto existente
      return this.productService.updateProduct(this.product.id, productToSave).toPromise();
    } else {
      // Crear nuevo producto
      return this.productService.addProduct(productToSave).toPromise();
    }
  }

  markFormGroupTouched() {
    Object.keys(this.productForm.controls).forEach(key => {
      const control = this.productForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.productForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) return `${fieldName} es requerido`;
      if (field.errors['minlength']) return `${fieldName} es muy corto`;
      if (field.errors['min']) return `${fieldName} debe ser mayor a 0`;
    }
    return '';
  }

  showToastMessage(message: string, color: string = 'success') {
    this.toastMessage = message;
    this.toastColor = color;
    this.showToast = true;
  }

  dismiss(saved: boolean = false) {
    this.modalController.dismiss(saved);
  }
}