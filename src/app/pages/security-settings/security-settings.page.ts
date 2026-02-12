import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon,
  IonCard, IonCardContent, IonItem, IonLabel, IonList, IonBackButton,
  IonButtons, IonToast, IonModal, IonInput, IonSpinner, AlertController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  person, lockClosed, shield, chevronForward, create, arrowBack, eye, eyeOff, close, checkmark, ellipseOutline } from 'ionicons/icons';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-security-settings',
  templateUrl: './security-settings.page.html',
  styleUrls: ['./security-settings.page.scss'],
  standalone: true,
  imports: [
    IonSpinner, IonInput, IonModal, IonToast, IonButtons, IonBackButton, IonList, IonLabel, IonItem, 
    IonCardContent, IonCard, IonIcon, IonButton, IonContent, 
    IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule
  ]
})
export class SecuritySettingsPage implements OnInit {
  currentUser: User | null = null;
  isLoading = false;
  showToast = false;
  toastMessage = '';
  toastColor = 'success';

  // Password change modal
  showPasswordModal = false;
  isChangingPassword = false;
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  
  // Password visibility toggles
  showCurrentPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;
  
  // Validation errors
  passwordErrors = {
    current: '',
    new: '',
    confirm: ''
  };

  // Username editing
  showUsernameModal = false;
  isUpdatingUsername = false;
  newUsername = '';
  usernameError = '';
  isCheckingAvailability = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    addIcons({person,create,lockClosed,shield,close,ellipseOutline,checkmark,chevronForward,arrowBack,eye,eyeOff});
  }

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  goBack() {
    this.router.navigate(['/tabs/profile']);
  }

  editUsername() {
    this.showUsernameModal = true;
    this.newUsername = this.getCurrentUsername();
    this.usernameError = '';
  }

  closeUsernameModal() {
    this.showUsernameModal = false;
    this.clearUsernameForm();
  }

  clearUsernameForm() {
    this.newUsername = '';
    this.usernameError = '';
    this.isCheckingAvailability = false;
  }

  validateUsername(username: string): boolean {
    // Reset error
    this.usernameError = '';

    // Check if empty
    if (!username || username.trim().length === 0) {
      this.usernameError = 'El nombre de usuario es requerido';
      return false;
    }

    // Check length
    if (username.length < 3) {
      this.usernameError = 'El nombre de usuario debe tener al menos 3 caracteres';
      return false;
    }

    if (username.length > 30) {
      this.usernameError = 'El nombre de usuario no puede exceder 30 caracteres';
      return false;
    }

    // Check format (alphanumeric and underscores only)
    const validFormat = /^[a-zA-Z0-9_]+$/.test(username);
    if (!validFormat) {
      this.usernameError = 'Solo se permiten letras, números y guiones bajos';
      return false;
    }

    // Check if same as current
    if (username === this.getCurrentUsername()) {
      this.usernameError = 'El nuevo nombre debe ser diferente al actual';
      return false;
    }

    return true;
  }

  async checkUsernameAvailability() {
    if (!this.validateUsername(this.newUsername)) {
      return;
    }

    this.isCheckingAvailability = true;

    try {
      const result = await this.authService.checkUsernameAvailability(this.newUsername).toPromise();
      
      if (!result?.available) {
        this.usernameError = result?.message || 'Este nombre de usuario no está disponible';
      }
    } catch (error: any) {
      console.error('Error checking username availability:', error);
      this.usernameError = 'Error verificando disponibilidad';
    } finally {
      this.isCheckingAvailability = false;
    }
  }

  async submitUsernameChange() {
    if (!this.validateUsername(this.newUsername)) {
      this.showToastMessage('Por favor corrige los errores antes de continuar', 'danger');
      return;
    }

    // Check availability first
    await this.checkUsernameAvailability();
    
    if (this.usernameError) {
      this.showToastMessage('El nombre de usuario no está disponible', 'danger');
      return;
    }

    this.isUpdatingUsername = true;

    try {
      const result = await this.authService.updateUsername(this.newUsername).toPromise();
      
      if (result?.success) {
        this.showToastMessage('Nombre de usuario actualizado correctamente', 'success');
        this.closeUsernameModal();
      } else {
        throw new Error(result?.message || 'Error al actualizar el nombre de usuario');
      }
    } catch (error: any) {
      console.error('Error updating username:', error);
      this.showToastMessage(error.message || 'Error al actualizar el nombre de usuario', 'danger');
    } finally {
      this.isUpdatingUsername = false;
    }
  }

  changePassword() {
    this.showPasswordModal = true;
    this.clearPasswordForm();
  }

  closePasswordModal() {
    this.showPasswordModal = false;
    this.clearPasswordForm();
  }

  clearPasswordForm() {
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.passwordErrors = {
      current: '',
      new: '',
      confirm: ''
    };
    this.showCurrentPassword = false;
    this.showNewPassword = false;
    this.showConfirmPassword = false;
  }

  togglePasswordVisibility(field: 'current' | 'new' | 'confirm') {
    switch (field) {
      case 'current':
        this.showCurrentPassword = !this.showCurrentPassword;
        break;
      case 'new':
        this.showNewPassword = !this.showNewPassword;
        break;
      case 'confirm':
        this.showConfirmPassword = !this.showConfirmPassword;
        break;
    }
  }

  validatePasswordForm(): boolean {
    let isValid = true;
    
    // Reset errors
    this.passwordErrors = {
      current: '',
      new: '',
      confirm: ''
    };

    // Validate current password
    if (!this.currentPassword || this.currentPassword.trim().length === 0) {
      this.passwordErrors.current = 'La contraseña actual es requerida';
      isValid = false;
    }

    // Validate new password
    if (!this.newPassword || this.newPassword.length < 8) {
      this.passwordErrors.new = 'La nueva contraseña debe tener al menos 8 caracteres';
      isValid = false;
    } else if (!this.validatePasswordStrength(this.newPassword)) {
      this.passwordErrors.new = 'La contraseña debe contener al menos una mayúscula, una minúscula y un número';
      isValid = false;
    } else if (this.newPassword === this.currentPassword) {
      this.passwordErrors.new = 'La nueva contraseña debe ser diferente a la actual';
      isValid = false;
    }

    // Validate password confirmation
    if (!this.confirmPassword) {
      this.passwordErrors.confirm = 'Confirma tu nueva contraseña';
      isValid = false;
    } else if (this.newPassword !== this.confirmPassword) {
      this.passwordErrors.confirm = 'Las contraseñas no coinciden';
      isValid = false;
    }

    return isValid;
  }

  validatePasswordStrength(password: string): boolean {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    
    return hasUpperCase && hasLowerCase && hasNumbers;
  }

  getPasswordRequirements() {
    return [
      {
        text: 'Al menos 8 caracteres',
        met: this.newPassword.length >= 8
      },
      {
        text: 'Una letra mayúscula',
        met: /[A-Z]/.test(this.newPassword)
      },
      {
        text: 'Una letra minúscula',
        met: /[a-z]/.test(this.newPassword)
      },
      {
        text: 'Un número',
        met: /\d/.test(this.newPassword)
      }
    ];
  }

  async submitPasswordChange() {
    if (!this.validatePasswordForm()) {
      this.showToastMessage('Por favor corrige los errores antes de continuar', 'danger');
      return;
    }

    this.isChangingPassword = true;

    try {
      // First validate current password
      const validationResult = await this.authService.validateCurrentPassword(this.currentPassword).toPromise();
      
      if (!validationResult?.valid) {
        this.passwordErrors.current = 'La contraseña actual es incorrecta';
        this.showToastMessage('La contraseña actual es incorrecta', 'danger');
        this.isChangingPassword = false;
        return;
      }

      // Change password
      const result = await this.authService.changePassword(this.currentPassword, this.newPassword).toPromise();
      
      if (result?.success) {
        this.showToastMessage('Contraseña cambiada exitosamente. Serás redirigido al login.', 'success');
        this.closePasswordModal();
        
        // Redirect to login after a short delay
        setTimeout(() => {
          this.router.navigate(['/login']).then(() => {
            window.location.reload();
          });
        }, 2000);
      } else {
        throw new Error(result?.message || 'Error al cambiar la contraseña');
      }
    } catch (error: any) {
      console.error('Error changing password:', error);
      this.showToastMessage(error.message || 'Error al cambiar la contraseña', 'danger');
    } finally {
      this.isChangingPassword = false;
    }
  }

  private showToastMessage(message: string, color: string = 'success') {
    this.toastMessage = message;
    this.toastColor = color;
    this.showToast = true;
  }

  onToastDismiss() {
    this.showToast = false;
  }

  getLastPasswordChange(): string {
    // TODO: Implementar lógica real de última actualización
    return 'hace 2 días';
  }

  getCurrentUsername(): string {
    return this.currentUser?.name || this.currentUser?.email || 'Usuario';
  }
}