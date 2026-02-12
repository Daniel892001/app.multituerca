import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonInput, IonButton, IonIcon, IonSpinner 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmark, close, create } from 'ionicons/icons';

export interface ValidationRule {
  required?: boolean;
  min?: number;
  max?: number;
  type?: 'string' | 'number' | 'integer';
  pattern?: RegExp;
}

@Component({
  selector: 'app-editable-product-field',
  templateUrl: './editable-product-field.component.html',
  styleUrls: ['./editable-product-field.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonInput,
    IonButton,
    IonIcon,
    IonSpinner
  ]
})
export class EditableProductFieldComponent implements OnInit {
  @Input() value: any = '';
  @Input() type: 'text' | 'number' | 'currency' | 'integer' | 'textarea' = 'text';
  @Input() placeholder: string = '';
  @Input() label: string = '';
  @Input() isEditing: boolean = false;
  @Input() validation?: ValidationRule;
  @Input() loading: boolean = false;
  
  @Output() save = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();
  @Output() startEdit = new EventEmitter<void>();

  editValue: any = '';
  originalValue: any = '';
  validationError: string = '';
  isValid: boolean = true;

  constructor() {
    addIcons({ checkmark, close, create });
  }

  ngOnInit() {
    this.originalValue = this.value;
    this.editValue = this.value;
  }

  ngOnChanges() {
    if (!this.isEditing) {
      this.originalValue = this.value;
      this.editValue = this.value;
      this.validationError = '';
      this.isValid = true;
    }
  }

  onStartEdit() {
    if (this.loading) return;
    this.editValue = this.value;
    this.originalValue = this.value;
    this.validationError = '';
    this.isValid = true;
    this.startEdit.emit();
  }

  onSave() {
    if (!this.validateInput()) {
      return;
    }

    let processedValue = this.editValue;
    
    if (this.type === 'number' || this.type === 'currency') {
      processedValue = parseFloat(this.editValue);
      if (isNaN(processedValue)) {
        this.validationError = 'Debe ser un número válido';
        this.isValid = false;
        return;
      }
    }

    if (this.type === 'integer') {
      processedValue = parseInt(this.editValue, 10);
      if (isNaN(processedValue) || processedValue !== parseFloat(this.editValue)) {
        this.validationError = 'Debe ser un número entero';
        this.isValid = false;
        return;
      }
    }

    this.save.emit(processedValue);
  }

  onCancel() {
    this.editValue = this.originalValue;
    this.validationError = '';
    this.isValid = true;
    this.cancel.emit();
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && this.type !== 'textarea') {
      event.preventDefault();
      this.onSave();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.onCancel();
    }
  }

  onInput() {
    this.validateInput();
  }

  private validateInput(): boolean {
    this.validationError = '';
    this.isValid = true;

    if (!this.validation) {
      return true;
    }

    const value = this.editValue;

    // Required validation
    if (this.validation.required && (!value || value.toString().trim() === '')) {
      this.validationError = 'Este campo es requerido';
      this.isValid = false;
      return false;
    }

    // Type-specific validation
    if (this.type === 'number' || this.type === 'currency') {
      const numValue = parseFloat(value);
      if (isNaN(numValue)) {
        this.validationError = 'Debe ser un número válido';
        this.isValid = false;
        return false;
      }

      if (this.validation.min !== undefined && numValue < this.validation.min) {
        this.validationError = `El valor mínimo es ${this.validation.min}`;
        this.isValid = false;
        return false;
      }

      if (this.validation.max !== undefined && numValue > this.validation.max) {
        this.validationError = `El valor máximo es ${this.validation.max}`;
        this.isValid = false;
        return false;
      }
    }

    if (this.type === 'text' && typeof value === 'string') {
      if (this.validation.min !== undefined && value.length < this.validation.min) {
        this.validationError = `Mínimo ${this.validation.min} caracteres`;
        this.isValid = false;
        return false;
      }

      if (this.validation.max !== undefined && value.length > this.validation.max) {
        this.validationError = `Máximo ${this.validation.max} caracteres`;
        this.isValid = false;
        return false;
      }

      if (this.validation.pattern && !this.validation.pattern.test(value)) {
        this.validationError = 'Formato inválido';
        this.isValid = false;
        return false;
      }
    }

    return true;
  }

  getDisplayValue(): string {
    if (this.type === 'currency') {
      return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'USD'
      }).format(this.value || 0);
    }
    return this.value?.toString() || '';
  }

  getInputType(): string {
    if (this.type === 'number' || this.type === 'currency') {
      return 'number';
    }
    return 'text';
  }
}