import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon,
  IonCard, IonCardContent, IonItem, IonLabel, IonInput, IonCheckbox,
  IonText, IonSpinner, IonToast
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  mail, lockClosed, eye, eyeOff, person, arrowForward 
} from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonToast, IonSpinner, IonText, IonCheckbox,
    IonInput, IonLabel, IonItem, IonCardContent, IonCard, IonIcon,
    IonButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule
  ]
})
export class LoginPage implements OnInit {
  email: string = '';
  password: string = '';
  showPassword: boolean = false;
  rememberMe: boolean = false;
  isLoading: boolean = false;
  showToast: boolean = false;
  toastMessage: string = '';
  returnUrl: string = '/tabs/home';

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    addIcons({ 
      mail, lockClosed, eye, eyeOff, person, arrowForward 
    });
  }

  ngOnInit() {
    // Obtener URL de retorno si existe
    this.route.queryParams.subscribe(params => {
      if (params['returnUrl']) {
        this.returnUrl = params['returnUrl'];
      }
    });

    // Si ya está autenticado, redirigir
    if (this.authService.isAuthenticated()) {
      this.router.navigate([this.returnUrl]);
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  async onLogin() {
    if (!this.email || !this.password) {
      this.showToastMessage('Por favor completa todos los campos');
      return;
    }

    if (!this.isValidEmail(this.email)) {
      this.showToastMessage('Por favor ingresa un email válido');
      return;
    }

    this.isLoading = true;

    this.authService.login(this.email, this.password).subscribe({
      next: (user) => {
        this.isLoading = false;
        this.showToastMessage(`¡Bienvenido ${user.name}!`);
        setTimeout(() => {
          this.router.navigate([this.returnUrl]);
        }, 1000);
      },
      error: (error) => {
        this.isLoading = false;
        this.showToastMessage(error.message || 'Error al iniciar sesión. Verifica tus credenciales.');
      }
    });
  }

  goToRegister() {
    this.router.navigate(['/register'], { 
      queryParams: { returnUrl: this.returnUrl } 
    });
  }

  forgotPassword() {
    // Implementar recuperación de contraseña
    this.showToastMessage('Función próximamente disponible');
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private showToastMessage(message: string) {
    this.toastMessage = message;
    this.showToast = true;
  }

  // Datos de prueba para demo
  fillDemoData() {
    this.email = 'demo@mundituerca.com';
    this.password = 'demo123';
  }

  fillAdminData() {
    this.email = 'admin@mundituerca.com';
    this.password = 'admin123';
  }
}