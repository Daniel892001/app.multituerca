import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon,
  IonCard, IonCardContent, IonItem, IonLabel, IonList, IonAvatar,
  IonGrid, IonRow, IonCol, IonBadge, IonAlert, IonToggle
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  person, mail, call, location, settings, logOut,
  chevronForward, notifications, shield, help,
  star, heart, time, car, storefront, checkmarkCircle, people
} from 'ionicons/icons';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    IonToggle, IonAlert, IonBadge, IonGrid, IonRow, IonCol, IonAvatar, IonList, IonLabel, IonItem, IonCardContent, IonCard,
    IonIcon, IonButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule
  ]
})
export class ProfilePage implements OnInit {
  currentUser: User | null = null;
  isAuthenticated = false;
  showLogoutAlert = false;
  notificationsEnabled = true;
  pendingRequestsCount = 0;
  favoritesCount = 8; // Valor por defecto para usuarios normales

  logoutButtons = [
    {
      text: 'Cancelar',
      role: 'cancel',
      handler: () => this.cancelLogout()
    },
    {
      text: 'Cerrar Sesión',
      role: 'confirm',
      handler: () => this.logout()
    }
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    addIcons({
      person, mail, call, location, settings, logOut,
      chevronForward, notifications, shield, help,
      star, heart, time, car, storefront, checkmarkCircle, people
    });
  }

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isAuthenticated = user !== null;
      
      // Si es administrador, cargar solicitudes pendientes
      if (user && user.role === 'admin') {
        this.loadPendingRequests();
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }

  editProfile() {
    // Implementar edición de perfil
    console.log('Editar perfil');
  }

  viewOrders() {
    this.router.navigate(['/orders']);
  }

  viewFavorites() {
    // Implementar vista de favoritos
    console.log('Ver favoritos');
  }

  viewFavoritesOrRequests() {
    if (this.currentUser?.role === 'admin') {
      // Navegar a la página de solicitudes para administradores
      this.router.navigate(['/admin/requests']);
    } else {
      // Navegar a favoritos para usuarios normales
      this.viewFavorites();
    }
  }

  loadPendingRequests() {
    // Cargar solicitudes pendientes para administradores
    this.authService.getPendingRequests().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.pendingRequestsCount = response.data.requests.length;
        }
      },
      error: (error) => {
        console.error('Error cargando solicitudes:', error);
        this.pendingRequestsCount = 0;
      }
    });
  }

  viewAddresses() {
    // Implementar gestión de direcciones
    console.log('Gestionar direcciones');
  }

  viewNotificationSettings() {
    // Implementar configuración de notificaciones
    console.log('Configuración de notificaciones');
  }

  viewPrivacySettings() {
    this.router.navigate(['/security-settings']);
  }

  viewHelp() {
    this.router.navigate(['/help-support']);
  }

  viewAbout() {
    this.router.navigate(['/about']);
  }

  goToAdmin() {
    console.log('🔍 goToAdmin called from profile');
    console.log('🔍 Current user:', this.authService.getCurrentUser());
    console.log('🔍 Is admin check:', this.authService.isAdmin());
    
    if (this.authService.isAdmin()) {
      console.log('🔍 User is admin, navigating to /admin-panel');
      this.router.navigate(['/admin-panel']).then(success => {
        console.log('🔍 Navigation result:', success);
      }).catch(error => {
        console.error('🔍 Navigation error:', error);
      });
    } else {
      console.log('🔍 User is not admin, cannot navigate');
    }
  }

  confirmLogout() {
    this.showLogoutAlert = true;
  }

  logout() {
    this.authService.logout().subscribe({
      next: (response) => {
        console.log('Logout exitoso:', response);
        this.showLogoutAlert = false;
        
        // Forzar actualización del estado local
        this.currentUser = null;
        this.isAuthenticated = false;
        
        // Redirigir al login en lugar de home para forzar nueva autenticación
        this.router.navigate(['/login']).then(() => {
          // Recargar la página para asegurar que se limpie todo el estado
          window.location.reload();
        });
      },
      error: (error) => {
        console.error('Error en logout:', error);
        // Aún así, limpiar datos locales y redirigir
        this.showLogoutAlert = false;
        this.currentUser = null;
        this.isAuthenticated = false;
        
        // Redirigir al login y recargar
        this.router.navigate(['/login']).then(() => {
          window.location.reload();
        });
      }
    });
  }

  cancelLogout() {
    this.showLogoutAlert = false;
  }

  getUserInitials(): string {
    if (!this.currentUser?.name) return 'U';
    return this.currentUser.name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  getRoleDisplayName(): string {
    if (!this.currentUser) return '';
    return this.currentUser.role === 'admin' ? 'Administrador' : 'Cliente';
  }

  getRoleBadgeColor(): string {
    if (!this.currentUser) return 'medium';
    return this.currentUser.role === 'admin' ? 'primary' : 'success';
  }
}