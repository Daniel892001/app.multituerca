import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon,
  IonCard, IonCardContent, IonItem, IonLabel, IonAvatar,
  IonBadge, IonAlert, IonModal, IonTextarea, IonSpinner,
  IonButtons, IonBackButton
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  checkmark, close, call, location, peopleOutline, arrowBack
} from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';

interface RegistrationRequest {
  RequestID: number;
  Nombre: string;
  Apellido: string;
  Email: string;
  Telefono: string;
  Direccion: string;
  RequestedRole: 'cliente' | 'empleado';
  Justification: string;
  Status: string;
  RequestedAt: string;
}

@Component({
  selector: 'app-requests',
  templateUrl: './requests.page.html',
  styleUrls: ['./requests.page.scss'],
  standalone: true,
  imports: [
    IonBackButton, IonButtons, IonSpinner, IonTextarea, IonModal, IonAlert, IonBadge, IonAvatar, IonLabel, IonItem, IonCardContent, IonCard,
    IonIcon, IonButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule
  ]
})
export class RequestsPage implements OnInit {
  requests: RegistrationRequest[] = [];
  isLoading = true;
  showRejectDialog = false;
  selectedRequest: RegistrationRequest | null = null;
  rejectComments = '';
  processingRequest: number | null = null;
  showAlert = false;
  alertHeader = '';
  alertMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    addIcons({
      checkmark, close, call, location, peopleOutline, arrowBack
    });
  }

  ngOnInit() {
    this.loadRequests();
  }

  loadRequests() {
    this.isLoading = true;
    this.authService.getPendingRequests().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.requests = response.data.requests;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error cargando solicitudes:', error);
        this.showErrorAlert('Error', 'No se pudieron cargar las solicitudes. Intenta nuevamente.');
        this.isLoading = false;
      }
    });
  }

  approveRequest(request: RegistrationRequest) {
    this.processingRequest = request.RequestID;
    
    this.authService.reviewRequest(request.RequestID, 'approve').subscribe({
      next: (response) => {
        if (response.success) {
          this.showSuccessAlert('Solicitud Aprobada', `Usuario ${request.Email} aprobado exitosamente.`);
          this.removeRequestFromList(request.RequestID);
        } else {
          this.showErrorAlert('Error', response.message || 'No se pudo aprobar la solicitud.');
        }
        this.processingRequest = null;
      },
      error: (error) => {
        console.error('Error aprobando solicitud:', error);
        this.showErrorAlert('Error', 'No se pudo aprobar la solicitud. Intenta nuevamente.');
        this.processingRequest = null;
      }
    });
  }

  showRejectModal(request: RegistrationRequest) {
    this.selectedRequest = request;
    this.rejectComments = '';
    this.showRejectDialog = true;
  }

  closeRejectModal() {
    this.showRejectDialog = false;
    this.selectedRequest = null;
    this.rejectComments = '';
  }

  confirmRejectRequest() {
    if (!this.selectedRequest) return;

    this.processingRequest = this.selectedRequest.RequestID;
    
    this.authService.reviewRequest(
      this.selectedRequest.RequestID, 
      'reject', 
      this.rejectComments || 'Solicitud rechazada por el administrador'
    ).subscribe({
      next: (response) => {
        if (response.success) {
          this.showSuccessAlert('Solicitud Rechazada', `Solicitud de ${this.selectedRequest?.Email} rechazada.`);
          this.removeRequestFromList(this.selectedRequest!.RequestID);
          this.closeRejectModal();
        } else {
          this.showErrorAlert('Error', response.message || 'No se pudo rechazar la solicitud.');
        }
        this.processingRequest = null;
      },
      error: (error) => {
        console.error('Error rechazando solicitud:', error);
        this.showErrorAlert('Error', 'No se pudo rechazar la solicitud. Intenta nuevamente.');
        this.processingRequest = null;
      }
    });
  }

  removeRequestFromList(requestId: number) {
    this.requests = this.requests.filter(req => req.RequestID !== requestId);
  }

  getInitials(nombre: string, apellido: string): string {
    const firstInitial = nombre ? nombre.charAt(0).toUpperCase() : '';
    const lastInitial = apellido ? apellido.charAt(0).toUpperCase() : '';
    return firstInitial + lastInitial || 'U';
  }

  getRoleDisplayName(role: string): string {
    return role === 'empleado' ? 'Empleado' : 'Cliente';
  }

  getRoleBadgeColor(role: string): string {
    return role === 'empleado' ? 'warning' : 'primary';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  showSuccessAlert(header: string, message: string) {
    this.alertHeader = header;
    this.alertMessage = message;
    this.showAlert = true;
  }

  showErrorAlert(header: string, message: string) {
    this.alertHeader = header;
    this.alertMessage = message;
    this.showAlert = true;
  }
}