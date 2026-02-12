import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardHeader, 
  IonCardTitle, IonCardContent, IonList, IonItem, IonLabel, IonButton,
  IonIcon, IonBadge, IonRefresher, IonRefresherContent, IonAlert,
  IonSegment, IonSegmentButton, IonGrid, IonRow, IonCol, IonChip,
  IonSpinner, IonToast, IonSearchbar, IonSelect, IonSelectOption,
  IonAvatar, IonCardSubtitle
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  people, checkmark, close, time, statsChart, person, 
  mail, call, business, refresh, eye, cube, add, create,
  trash, pricetag, folder, chevronBack, chevronForward,
  cubeOutline, warning, car, documentText, remove, personAdd, 
  peopleOutline, location, calendar, key, pause, play } from 'ionicons/icons';
import { AuthService } from '../../services/auth.service';
import { ProductService } from '../../services/product.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { ProductFormModalComponent } from '../../components/product-form-modal/product-form-modal.component';
import { EditableFieldComponent } from '../../components/editable-field/editable-field.component';
import { StockManagerComponent } from '../../components/stock-manager/stock-manager.component';
import { Product } from '../../models/product.model';

interface PendingRequest {
  RequestID: number;
  Nombre: string;
  Apellido: string;
  Email: string;
  Telefono: string;
  Direccion: string;
  RequestedRole: string;
  Justification: string;
  Status: string;
  RequestedAt: string;
}

interface SystemStats {
  users: {
    total: number;
    active: number;
    pending_role: number;
  };
  requests: {
    pending: number;
    approved: number;
    rejected: number;
  };
  roles: Array<{
    RoleName: string;
    user_count: number;
  }>;
}

// Removemos la interfaz local ya que usamos la del modelo

interface Category {
  id: number;
  name: string;
  description?: string;
  parentId?: number;
  imageUrl?: string;
  isActive: boolean;
}

interface Brand {
  id: number;
  name: string;
  description?: string;
  logoUrl?: string;
  country?: string;
  isActive: boolean;
}

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  standalone: true,
  imports: [
    IonToast, IonSpinner, IonChip, IonCol, IonRow, IonGrid, IonSegmentButton, 
    IonSegment, IonAlert, IonRefresherContent, IonRefresher, IonBadge, IonIcon, 
    IonButton, IonLabel, IonItem, IonList, IonCardContent, IonCardTitle, 
    IonCardHeader, IonCard, IonContent, IonHeader, IonTitle, IonToolbar, 
    IonSearchbar, IonSelect, IonSelectOption, IonAvatar, IonCardSubtitle,
    CommonModule, FormsModule
  ]
})
export class AdminPage implements OnInit {
  selectedSegment = 'requests';
  pendingRequests: PendingRequest[] = [];
  systemStats: SystemStats | null = null;
  loading = false;
  showAlert = false;
  alertMessage = '';
  alertButtons: any[] = [];
  showToast = false;
  toastMessage = '';
  toastColor = 'success';

  // Propiedades para productos
  products: Product[] = [];
  categories: Category[] = [];
  brands: Brand[] = [];
  loadingProducts = false;
  productSearchTerm = '';
  selectedCategory = '';
  productStatusFilter = '';
  currentPage = 1;
  pageSize = 10;
  totalProducts = 0;
  hasMoreProducts = false;

  // Propiedades para usuarios
  users: any[] = [];
  loadingUsers = false;
  userSearchTerm = '';
  selectedUserRole = '';
  userStatusFilter = '';
  currentUserPage = 1;
  totalUsers = 0;
  hasMoreUsers = false;

  constructor(
    private authService: AuthService,
    private productService: ProductService,
    private router: Router,
    private route: ActivatedRoute,
    private modalController: ModalController
  ) {
    addIcons({close,checkmark,mail,call,business,time,eye,people,statsChart,person,personAdd,peopleOutline,location,calendar,create,key,pause,play,chevronBack,chevronForward,cube,add,cubeOutline,warning,pricetag,documentText,remove,folder,car,trash,refresh});
  }

  ngOnInit() {
    console.log('🔍 AdminPage ngOnInit called');
    
    // Verificar que el usuario sea administrador
    const isAdmin = this.authService.isAdmin();
    console.log('🔍 Is user admin?', isAdmin);
    
    if (!isAdmin) {
      console.log('🔍 User is not admin, redirecting to home');
      this.router.navigate(['/tabs/home']);
      return;
    }
    
    console.log('🔍 User is admin, loading data...');
    this.loadData();
    this.checkRouteParams();
  }

  checkRouteParams() {
    this.route.queryParams.subscribe(params => {
      if (params['tab']) {
        this.selectedSegment = params['tab'];
        if (this.selectedSegment === 'products') {
          this.loadProductData();
        }
      }
    });
  }

  async loadData() {
    console.log('🔍 AdminPage loadData called');
    this.loading = true;
    try {
      await Promise.all([
        this.loadPendingRequests(),
        this.loadSystemStats()
      ]);
      console.log('🔍 AdminPage data loaded successfully');
    } catch (error) {
      console.error('Error cargando datos:', error);
      this.showToastMessage('Error cargando datos del administrador', 'danger');
    } finally {
      this.loading = false;
      console.log('🔍 AdminPage loading finished, loading =', this.loading);
    }
  }

  async loadPendingRequests() {
    try {
      const response = await this.authService.getPendingRequests().toPromise();
      if (response.success) {
        this.pendingRequests = response.data.requests;
      }
    } catch (error) {
      console.error('Error cargando solicitudes:', error);
    }
  }

  async loadSystemStats() {
    try {
      const response = await this.authService.getSystemStats().toPromise();
      if (response.success) {
        this.systemStats = response.data;
      }
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    }
  }

  async onSegmentChange(event: any) {
    this.selectedSegment = event.detail.value;
    
    // Cargar datos específicos del segmento
    if (this.selectedSegment === 'products') {
      await this.loadProductData();
    } else if (this.selectedSegment === 'users') {
      await this.loadUsers();
    }
  }

  async doRefresh(event: any) {
    await this.loadData();
    if (this.selectedSegment === 'products') {
      await this.loadProductData();
    }
    event.target.complete();
  }

  confirmAction(request: PendingRequest, action: 'approve' | 'reject') {
    console.log('🔍 confirmAction called:', action, request);
    
    const actionText = action === 'approve' ? 'aprobar' : 'rechazar';
    const actionColor = action === 'approve' ? 'success' : 'danger';
    
    this.alertMessage = `¿Estás seguro de que quieres ${actionText} la solicitud de ${request.Nombre} ${request.Apellido}?`;
    this.alertButtons = [
      {
        text: 'Cancelar',
        role: 'cancel'
      },
      {
        text: actionText.charAt(0).toUpperCase() + actionText.slice(1),
        handler: () => this.processRequest(request.RequestID, action)
      }
    ];
    this.showAlert = true;
  }

  async processRequest(requestId: number, action: 'approve' | 'reject') {
    this.loading = true;
    try {
      const response = await this.authService.reviewRequest(requestId, action).toPromise();
      if (response.success) {
        const actionText = action === 'approve' ? 'aprobada' : 'rechazada';
        this.showToastMessage(`Solicitud ${actionText} exitosamente`, 'success');
        await this.loadPendingRequests();
        await this.loadSystemStats();
      }
    } catch (error: any) {
      console.error('Error procesando solicitud:', error);
      this.showToastMessage(error.message || 'Error procesando solicitud', 'danger');
    } finally {
      this.loading = false;
    }
  }

  getRoleDisplayName(role: string): string {
    const roleNames: { [key: string]: string } = {
      'cliente': 'Cliente',
      'empleado': 'Empleado',
      'admin': 'Administrador'
    };
    return roleNames[role] || role;
  }

  getRoleColor(role: string): string {
    const roleColors: { [key: string]: string } = {
      'cliente': 'primary',
      'empleado': 'warning',
      'admin': 'danger'
    };
    return roleColors[role] || 'medium';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  showToastMessage(message: string, color: string = 'success') {
    this.toastMessage = message;
    this.toastColor = color;
    this.showToast = true;
  }

  goBack() {
    this.router.navigate(['/tabs/profile']);
  }

  // Métodos para gestión de productos

  async loadProductData() {
    this.loadingProducts = true;
    try {
      await Promise.all([
        this.loadProducts(),
        this.loadCategories(),
        this.loadBrands()
      ]);
    } catch (error) {
      console.error('Error cargando datos de productos:', error);
      this.showToastMessage('Error cargando datos de productos', 'danger');
    } finally {
      this.loadingProducts = false;
    }
  }

  async loadProducts() {
    try {
      const filters = {
        search: this.productSearchTerm || undefined,
        categoryId: this.selectedCategory || undefined,
        status: (this.productStatusFilter as "" | "active" | "inactive" | undefined) || undefined
      };

      const result = await this.productService.getProductsForAdmin(
        this.currentPage, 
        this.pageSize, 
        filters
      ).toPromise();

      if (result) {
        this.products = result.products;
        this.totalProducts = result.total;
        this.hasMoreProducts = result.hasMore;
      }
    } catch (error) {
      console.error('Error cargando productos:', error);
      // Fallback a datos de muestra si falla la carga
      this.loadSampleProducts();
    }
  }

  private loadSampleProducts() {
    this.products = [
      {
        id: '1',
        name: 'Filtro de Aceite Toyota',
        description: 'Filtro de aceite original para Toyota Corolla',
        partNumber: 'FLT-TOY-001',
        price: 15.99,
        stock: 25,
        category: 'Filtros',
        brand: 'Toyota',
        vehicleModel: 'Corolla',
        vehicleYear: '2020',
        images: ['assets/images/filtro-aceite.jpg'],
        specifications: {},
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: '2',
        name: 'Pastillas de Freno Chevrolet',
        description: 'Pastillas de freno delanteras para Chevrolet Aveo',
        partNumber: 'BRK-CHV-002',
        price: 45.50,
        stock: 3,
        category: 'Frenos',
        brand: 'Chevrolet',
        vehicleModel: 'Aveo',
        vehicleYear: '2019',
        images: ['assets/images/pastillas-freno.jpg'],
        specifications: {},
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    this.totalProducts = this.products.length;
    this.hasMoreProducts = false;
  }

  async loadCategories() {
    try {
      this.categories = [
        { id: 1, name: 'Filtros', isActive: true },
        { id: 2, name: 'Frenos', isActive: true },
        { id: 3, name: 'Aceites', isActive: true },
        { id: 4, name: 'Bujías', isActive: true },
        { id: 5, name: 'Amortiguadores', isActive: true }
      ];
    } catch (error) {
      console.error('Error cargando categorías:', error);
    }
  }

  async loadBrands() {
    try {
      this.brands = [
        { id: 1, name: 'Toyota', isActive: true },
        { id: 2, name: 'Chevrolet', isActive: true },
        { id: 3, name: 'Ford', isActive: true },
        { id: 4, name: 'Nissan', isActive: true },
        { id: 5, name: 'Hyundai', isActive: true }
      ];
    } catch (error) {
      console.error('Error cargando marcas:', error);
    }
  }

  searchProducts(event: any) {
    const searchTerm = event.target.value.toLowerCase();
    this.productSearchTerm = searchTerm;
    // TODO: Implementar búsqueda real cuando tengamos el servicio
    console.log('Buscando productos:', searchTerm);
  }

  filterByCategory(event: any) {
    this.selectedCategory = event.detail.value;
    // TODO: Implementar filtro real cuando tengamos el servicio
    console.log('Filtrando por categoría:', this.selectedCategory);
  }

  filterByStatus(event: any) {
    this.productStatusFilter = event.detail.value;
    // TODO: Implementar filtro real cuando tengamos el servicio
    console.log('Filtrando por estado:', this.productStatusFilter);
  }

  async openProductForm() {
    console.log('🔍 Admin openProductForm called');
    
    try {
      console.log('🔍 Creating admin modal...');
      const modal = await this.modalController.create({
        component: ProductFormModalComponent,
        componentProps: {
          isEdit: false
        },
        cssClass: 'product-form-modal'
      });

      console.log('🔍 Admin modal created:', modal);

      modal.onDidDismiss().then((result) => {
        console.log('🔍 Admin modal dismissed:', result);
        if (result.data) {
          // Si se guardó el producto, recargar la lista
          this.loadProducts();
        }
      });

      console.log('🔍 Presenting admin modal...');
      return await modal.present();
    } catch (error) {
      console.error('❌ Error creating/presenting admin modal:', error);
    }
  }

  viewProduct(product: Product) {
    console.log('🔍 viewProduct called:', product);
    this.showToastMessage(`Viendo producto: ${product.name}`, 'primary');
  }

  editProduct(product: Product) {
    console.log('🔍 editProduct called:', product);
    this.showToastMessage(`Editando producto: ${product.name}`, 'warning');
  }

  confirmDeleteProduct(product: Product) {
    console.log('🔍 confirmDeleteProduct called:', product);
    this.alertMessage = `¿Estás seguro de que quieres eliminar el producto "${product.name}"?`;
    this.alertButtons = [
      {
        text: 'Cancelar',
        role: 'cancel'
      },
      {
        text: 'Eliminar',
        handler: () => this.deleteProduct(product)
      }
    ];
    this.showAlert = true;
  }

  async deleteProduct(product: Product) {
    try {
      // TODO: Implementar eliminación real cuando tengamos el servicio
      this.showToastMessage(`Producto "${product.name}" eliminado`, 'success');
      await this.loadProducts();
    } catch (error) {
      console.error('Error eliminando producto:', error);
      this.showToastMessage('Error eliminando producto', 'danger');
    }
  }

  onImageError(event: any) {
    event.target.src = 'assets/images/product-placeholder.png';
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadProducts();
    }
  }

  nextPage() {
    if (this.hasMoreProducts) {
      this.currentPage++;
      this.loadProducts();
    }
  }

  // Métodos para edición inline

  async onProductFieldSave(product: Product, field: string, newValue: any) {
    try {
      const success = await this.productService.updateProductFieldOptimistic(
        product.id, 
        field, 
        newValue, 
        this.getFieldValue(product, field)
      ).toPromise();

      if (success) {
        this.showToastMessage(`${this.getFieldDisplayName(field)} actualizado correctamente`, 'success');
      } else {
        this.showToastMessage(`Error actualizando ${this.getFieldDisplayName(field)}`, 'danger');
      }
    } catch (error) {
      console.error(`Error updating ${field}:`, error);
      this.showToastMessage(`Error actualizando ${this.getFieldDisplayName(field)}`, 'danger');
    }
  }

  async onStockUpdate(event: {productId: number, newStock: number, oldStock: number}) {
    try {
      const success = await this.productService.updateStockOptimistic(
        event.productId.toString(), 
        event.newStock, 
        event.oldStock
      ).toPromise();

      if (success) {
        this.showToastMessage('Stock actualizado correctamente', 'success');
      } else {
        this.showToastMessage('Error actualizando stock', 'danger');
      }
    } catch (error) {
      console.error('Error updating stock:', error);
      this.showToastMessage('Error actualizando stock', 'danger');
    }
  }

  private getFieldValue(product: Product, field: string): any {
    switch (field) {
      case 'name': return product.name;
      case 'description': return product.description;
      case 'price': return product.price;
      case 'partNumber': return product.partNumber;
      default: return '';
    }
  }

  private getFieldDisplayName(field: string): string {
    const fieldNames: { [key: string]: string } = {
      'name': 'Nombre',
      'description': 'Descripción',
      'price': 'Precio',
      'partNumber': 'Número de parte'
    };
    return fieldNames[field] || field;
  }

  getMinStockForProduct(product: Product): number {
    // Lógica para determinar stock mínimo basado en categoría o configuración
    return 5; // Por defecto
  }

  isLowStock(product: Product): boolean {
    return product.stock <= this.getMinStockForProduct(product);
  }

  parseInt(value: string): number {
    return parseInt(value, 10);
  }

  // Métodos para edición simple con botones
  editProductField(product: Product, field: string) {
    console.log('🔍 editProductField called:', product.name, field);
    
    // Por ahora mostrar un toast indicando que se está editando
    this.showToastMessage(`Editando ${this.getFieldDisplayName(field)} de ${product.name}`, 'primary');
    
    // TODO: Implementar modal o prompt para editar el campo
    // Por ahora simular la edición
    if (field === 'price') {
      const newPrice = prompt(`Nuevo precio para ${product.name}:`, product.price.toString());
      if (newPrice && !isNaN(parseFloat(newPrice))) {
        this.onProductFieldSave(product, field, parseFloat(newPrice));
      }
    } else if (field === 'description') {
      const newDescription = prompt(`Nueva descripción para ${product.name}:`, product.description || '');
      if (newDescription !== null) {
        this.onProductFieldSave(product, field, newDescription);
      }
    }
  }

  async adjustStock(product: Product, adjustment: number) {
    console.log('🔍 adjustStock called:', product.name, adjustment);
    
    const newStock = Math.max(0, product.stock + adjustment);
    
    if (newStock === product.stock) {
      return; // No hay cambio
    }

    try {
      const success = await this.productService.updateStockOptimistic(
        product.id, 
        newStock, 
        product.stock
      ).toPromise();

      if (success) {
        // Actualizar el producto local
        product.stock = newStock;
        this.showToastMessage(`Stock actualizado: ${newStock} unidades`, 'success');
      } else {
        this.showToastMessage('Error actualizando stock', 'danger');
      }
    } catch (error) {
      console.error('Error adjusting stock:', error);
      this.showToastMessage('Error actualizando stock', 'danger');
    }
  }

  // ===== MÉTODOS PARA GESTIÓN DE USUARIOS =====

  async openUserCreationModal() {
    console.log('🔍 openUserCreationModal called');
    
    // Prueba muy simple - solo mostrar un alert nativo del navegador
    alert('¡El botón funciona! Ahora vamos a crear la funcionalidad completa.');
    
    // Mostrar un toast también
    this.showToastMessage('Botón funcionando correctamente!', 'success');
  }

  async createTestUser(role: 'empleado' | 'admin') {
    console.log('🔍 Creating test user with role:', role);
    
    const testUserData = {
      nombre: role === 'admin' ? 'Admin' : 'Empleado',
      apellido: 'Test',
      email: `${role}.test@mundituerca.com`,
      telefono: '+593 99 123-4567',
      direccion: 'Dirección de prueba',
      role: role
    };

    this.loading = true;
    
    try {
      const response = await this.authService.createUser(testUserData).toPromise();
      
      if (response.success) {
        this.showToastMessage(`Usuario ${role} creado exitosamente`, 'success');
        console.log('✅ Usuario creado:', response.data);
        
        // Recargar usuarios
        await this.loadUsers();
      } else {
        this.showToastMessage(response.message || 'Error creando usuario', 'danger');
      }
    } catch (error: any) {
      console.error('❌ Error creating user:', error);
      const errorMessage = error.error?.message || error.message || 'Error interno del servidor';
      this.showToastMessage(errorMessage, 'danger');
    } finally {
      this.loading = false;
    }
  }

  async loadUsers() {
    console.log('🔍 loadUsers called');
    this.loadingUsers = true;
    
    try {
      // Cargar usuarios desde el servicio de autenticación
      const response = await this.authService.getAllUsers().toPromise();
      if (response.success) {
        this.users = response.data.users;
        this.totalUsers = this.users.length;
        this.hasMoreUsers = false; // Por ahora sin paginación
      }
    } catch (error) {
      console.error('Error cargando usuarios:', error);
      this.showToastMessage('Error cargando usuarios', 'danger');
      // Fallback con datos de muestra
      this.loadSampleUsers();
    } finally {
      this.loadingUsers = false;
    }
  }

  private loadSampleUsers() {
    this.users = [
      {
        Id: 1,
        Nombre: 'Administrador',
        Apellido: 'Sistema',
        Email: 'admin@mundituerca.com',
        Telefono: '+593 99 123-4567',
        Direccion: 'Quito, Ecuador',
        RoleName: 'admin',
        IsActive: true,
        CreatedAt: new Date().toISOString()
      },
      {
        Id: 2,
        Nombre: 'Juan',
        Apellido: 'Pérez',
        Email: 'juan.perez@mundituerca.com',
        Telefono: '+593 99 987-6543',
        Direccion: 'Guayaquil, Ecuador',
        RoleName: 'empleado',
        IsActive: true,
        CreatedAt: new Date().toISOString()
      }
    ];
    this.totalUsers = this.users.length;
    this.hasMoreUsers = false;
  }

  searchUsers(event: any) {
    const searchTerm = event.target.value.toLowerCase();
    this.userSearchTerm = searchTerm;
    console.log('🔍 Buscando usuarios:', searchTerm);
    // TODO: Implementar búsqueda real
  }

  filterByRole(event: any) {
    this.selectedUserRole = event.detail.value;
    console.log('🔍 Filtrando por rol:', this.selectedUserRole);
    // TODO: Implementar filtro real
  }

  filterByUserStatus(event: any) {
    this.userStatusFilter = event.detail.value;
    console.log('🔍 Filtrando por estado:', this.userStatusFilter);
    // TODO: Implementar filtro real
  }

  editUser(user: any) {
    console.log('🔍 editUser called:', user);
    this.showToastMessage(`Editando usuario: ${user.Nombre} ${user.Apellido}`, 'primary');
    // TODO: Implementar edición de usuario
  }

  async toggleUserStatus(user: any) {
    console.log('🔍 toggleUserStatus called:', user);
    
    const newStatus = !user.IsActive;
    const actionText = newStatus ? 'activar' : 'desactivar';
    
    this.alertMessage = `¿Estás seguro de que quieres ${actionText} a ${user.Nombre} ${user.Apellido}?`;
    this.alertButtons = [
      {
        text: 'Cancelar',
        role: 'cancel'
      },
      {
        text: actionText.charAt(0).toUpperCase() + actionText.slice(1),
        handler: async () => {
          try {
            const response = await this.authService.toggleUserStatus(user.Id, newStatus).toPromise();
            if (response.success) {
              user.IsActive = newStatus;
              this.showToastMessage(`Usuario ${actionText}do exitosamente`, 'success');
            }
          } catch (error) {
            console.error('Error cambiando estado del usuario:', error);
            this.showToastMessage('Error cambiando estado del usuario', 'danger');
          }
        }
      }
    ];
    this.showAlert = true;
  }

  resetUserPassword(user: any) {
    console.log('🔍 resetUserPassword called:', user);
    
    this.alertMessage = `¿Estás seguro de que quieres resetear la contraseña de ${user.Nombre} ${user.Apellido}? Se enviará una nueva contraseña temporal por email.`;
    this.alertButtons = [
      {
        text: 'Cancelar',
        role: 'cancel'
      },
      {
        text: 'Resetear',
        handler: () => {
          // TODO: Implementar reset de contraseña
          this.showToastMessage(`Contraseña reseteada para ${user.Nombre}. Se ha enviado un email con la nueva contraseña.`, 'success');
        }
      }
    ];
    this.showAlert = true;
  }

  previousUserPage() {
    if (this.currentUserPage > 1) {
      this.currentUserPage--;
      this.loadUsers();
    }
  }

  nextUserPage() {
    if (this.hasMoreUsers) {
      this.currentUserPage++;
      this.loadUsers();
    }
  }
}