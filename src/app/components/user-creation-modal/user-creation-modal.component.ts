import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
    IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonLabel, IonInput,
    IonSelect, IonSelectOption, IonButton, IonButtons, IonIcon, IonTextarea,
    IonGrid, IonRow, IonCol, IonSpinner, IonToast
} from '@ionic/angular/standalone';
import { ModalController } from '@ionic/angular';
import { AuthService } from '../../services/auth.service';
import { addIcons } from 'ionicons';
import { close, person, mail, call, location, business } from 'ionicons/icons';

interface UserCreationForm {
    nombre: string;
    apellido: string;
    email: string;
    telefono?: string;
    direccion?: string;
    role: 'empleado' | 'admin';
}

@Component({
    selector: 'app-user-creation-modal',
    templateUrl: './user-creation-modal.component.html',
    styleUrls: ['./user-creation-modal.component.scss'],
    standalone: true,
    imports: [
        CommonModule, FormsModule, ReactiveFormsModule,
        IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonLabel, IonInput,
        IonSelect, IonSelectOption, IonButton, IonButtons, IonIcon, IonTextarea,
        IonGrid, IonRow, IonCol, IonSpinner, IonToast
    ]
})
export class UserCreationModalComponent implements OnInit {
    userForm: FormGroup;
    isLoading = false;
    showToast = false;
    toastMessage = '';
    toastColor = 'success';

    constructor(
        private modalController: ModalController,
        private authService: AuthService,
        private formBuilder: FormBuilder
    ) {
        addIcons({ close, person, mail, call, location, business });

        this.userForm = this.formBuilder.group({
            nombre: ['', [Validators.required, Validators.minLength(2)]],
            apellido: ['', [Validators.required, Validators.minLength(2)]],
            email: ['', [Validators.required, Validators.email]],
            telefono: [''],
            direccion: [''],
            role: ['empleado', [Validators.required]]
        });
    }

    ngOnInit() {
        console.log('🔍 UserCreationModalComponent initialized');
    }

    dismiss() {
        this.modalController.dismiss();
    }

    async createUser() {
        if (this.userForm.valid) {
            this.isLoading = true;

            try {
                const formData: UserCreationForm = this.userForm.value;
                console.log('🔍 Creating user with data:', formData);

                const response = await this.authService.createUser(formData).toPromise();

                if (response.success) {
                    this.showToastMessage('Usuario creado exitosamente', 'success');

                    // Esperar un momento para mostrar el toast antes de cerrar
                    setTimeout(() => {
                        this.modalController.dismiss({
                            success: true,
                            user: response.data.user,
                            message: response.message
                        });
                    }, 1500);
                } else {
                    this.showToastMessage(response.message || 'Error creando usuario', 'danger');
                }
            } catch (error: any) {
                console.error('Error creating user:', error);
                const errorMessage = error.error?.message || error.message || 'Error interno del servidor';
                this.showToastMessage(errorMessage, 'danger');
            } finally {
                this.isLoading = false;
            }
        } else {
            this.markFormGroupTouched();
            this.showToastMessage('Por favor completa todos los campos requeridos', 'warning');
        }
    }

    private markFormGroupTouched() {
        Object.keys(this.userForm.controls).forEach(key => {
            const control = this.userForm.get(key);
            control?.markAsTouched();
        });
    }

    private showToastMessage(message: string, color: string = 'success') {
        this.toastMessage = message;
        this.toastColor = color;
        this.showToast = true;
    }

    // Getters para validación de formulario
    get nombre() { return this.userForm.get('nombre'); }
    get apellido() { return this.userForm.get('apellido'); }
    get email() { return this.userForm.get('email'); }
    get telefono() { return this.userForm.get('telefono'); }
    get direccion() { return this.userForm.get('direccion'); }
    get role() { return this.userForm.get('role'); }

    // Métodos de validación
    isFieldInvalid(fieldName: string): boolean {
        const field = this.userForm.get(fieldName);
        return !!(field && field.invalid && (field.dirty || field.touched));
    }

    getFieldError(fieldName: string): string {
        const field = this.userForm.get(fieldName);
        if (field && field.errors && (field.dirty || field.touched)) {
            if (field.errors['required']) {
                return `${this.getFieldDisplayName(fieldName)} es requerido`;
            }
            if (field.errors['email']) {
                return 'Email debe tener un formato válido';
            }
            if (field.errors['minlength']) {
                return `${this.getFieldDisplayName(fieldName)} debe tener al menos ${field.errors['minlength'].requiredLength} caracteres`;
            }
        }
        return '';
    }

    private getFieldDisplayName(fieldName: string): string {
        const fieldNames: { [key: string]: string } = {
            'nombre': 'Nombre',
            'apellido': 'Apellido',
            'email': 'Email',
            'telefono': 'Teléfono',
            'direccion': 'Dirección',
            'role': 'Rol'
        };
        return fieldNames[fieldName] || fieldName;
    }

    getRoleDisplayName(role: string): string {
        const roleNames: { [key: string]: string } = {
            'empleado': 'Empleado',
            'admin': 'Administrador'
        };
        return roleNames[role] || role;
    }
}