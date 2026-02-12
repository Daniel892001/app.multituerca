import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon,
  IonCard, IonCardContent, IonItem, IonLabel, IonInput, IonCheckbox,
  IonText, IonSpinner, IonToast, IonBackButton, IonButtons
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  mail, lockClosed, eye, eyeOff, person, call, arrowForward, 
  checkmarkCircle, arrowBack, home, business, document
} from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    IonButtons, IonBackButton, IonToast, IonSpinner, IonText, IonCheckbox, IonInput, 
    IonLabel, IonItem, IonCardContent, IonCard, IonIcon, IonButton, IonContent, 
    IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule
  ]
})
export class RegisterPage implements OnInit {
  formData = {
    name: '',
    nombre: '',
    apellido: '',
    email: '',
    phone: '',
    telefono: '',
    direccion: '',
    password: '',
    confirmPassword: '',
    requestedRole: 'cliente',
    justification: ''
  };
  
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  acceptTerms: boolean = false;
  isLoading: boolean = false;
  showToast: boolean = false;
  toastMessage: string = '';
  showAlert: boolean = false;
  alertMessage: string = '';
  alertHeader: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    addIcons({ 
      mail, lockClosed, eye, eyeOff, person, call, arrowForward, 
      checkmarkCircle, arrowBack, home, business, document
    });
  }

  ngOnInit() {
    // Si ya está autenticado, redirigir
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/tabs/home']);
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onRoleChange() {
    // Limpiar justificación si cambia a cliente
    if (this.formData.requestedRole === 'cliente') {
      this.formData.justification = '';
    }
  }

  async onRegister() {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;

    const registrationData = {
      nombre: this.formData.name || this.formData.nombre,
      apellido: this.formData.apellido,
      email: this.formData.email,
      password: this.formData.password,
      telefono: this.formData.phone || this.formData.telefono,
      direccion: this.formData.direccion,
      requestedRole: this.formData.requestedRole as 'cliente' | 'empleado',
      justification: this.formData.justification
    };

    this.authService.requestRegistration(registrationData).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.showSuccessAlert(response.message);
        } else {
          this.showToastMessage(response.message || 'Error al enviar la solicitud');
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.showToastMessage(error.message || 'Error al enviar la solicitud. Intenta nuevamente.');
      }
    });
  }

  validateForm(): boolean {
    // Validar campos requeridos - usar name que es lo que está en el template
    const nameToValidate = this.formData.name || this.formData.nombre;
    if (!nameToValidate.trim()) {
      this.showToastMessage('Por favor ingresa tu nombre');
      return false;
    }

    if (nameToValidate.trim().length < 2) {
      this.showToastMessage('El nombre debe tener al menos 2 caracteres');
      return false;
    }

    if (!this.formData.email.trim()) {
      this.showToastMessage('Por favor ingresa tu email');
      return false;
    }

    if (!this.isValidEmail(this.formData.email)) {
      this.showToastMessage('Por favor ingresa un email válido');
      return false;
    }

    if (!this.formData.password) {
      this.showToastMessage('Por favor ingresa una contraseña');
      return false;
    }

    if (this.formData.password.length < 6) {
      this.showToastMessage('La contraseña debe tener al menos 6 caracteres');
      return false;
    }

    if (this.formData.password !== this.formData.confirmPassword) {
      this.showToastMessage('Las contraseñas no coinciden');
      return false;
    }

    // Validar justificación para empleados
    if (this.formData.requestedRole === 'empleado') {
      if (!this.formData.justification.trim()) {
        this.showToastMessage('Los empleados deben proporcionar una justificación');
        return false;
      }
      if (this.formData.justification.trim().length < 10) {
        this.showToastMessage('La justificación debe tener al menos 10 caracteres');
        return false;
      }
    }

    if (!this.acceptTerms) {
      this.showToastMessage('Debes aceptar los términos y condiciones');
      return false;
    }

    return true;
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  private showSuccessAlert(message: string) {
    this.alertHeader = '¡Solicitud Enviada!';
    this.alertMessage = message;
    this.showAlert = true;
  }

  onAlertDismiss() {
    this.showAlert = false;
    this.router.navigate(['/login']);
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private showToastMessage(message: string) {
    this.toastMessage = message;
    this.showToast = true;
  }

  getPasswordStrength(): string {
    const password = this.formData.password;
    if (password.length === 0) return '';
    if (password.length < 6) return 'weak';
    if (password.length < 8) return 'medium';
    if (password.match(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)) return 'strong';
    return 'medium';
  }

  getPasswordStrengthColor(): string {
    const strength = this.getPasswordStrength();
    switch (strength) {
      case 'weak': return 'danger';
      case 'medium': return 'warning';
      case 'strong': return 'success';
      default: return 'medium';
    }
  }

  getRoleIcon(): string {
    return this.formData.requestedRole === 'empleado' ? 'business' : 'person';
  }

  getRoleDescription(): string {
    return this.formData.requestedRole === 'empleado' 
      ? 'Acceso completo a inventario y gestión de pedidos'
      : 'Acceso para realizar compras y ver historial';
  }

  viewTerms() {
    // TODO: Implementar vista de términos y condiciones
    console.log('Mostrar términos y condiciones');
  }

  viewPrivacyPolicy() {
    // TODO: Implementar vista de política de privacidad
    console.log('Mostrar política de privacidad');
  }
}