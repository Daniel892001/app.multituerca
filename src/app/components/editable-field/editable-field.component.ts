import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonInput, IonTextarea, IonButton, IonIcon 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmark, close, create } from 'ionicons/icons';

@Component({
  selector: 'app-editable-field',
  templateUrl: './editable-field.component.html',
  styleUrls: ['./editable-field.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonInput,
    IonTextarea,
    IonButton,
    IonIcon
  ]
})
export class EditableFieldComponent implements OnInit {
  @Input() value: any = '';
  @Input() type: 'text' | 'number' | 'currency' | 'textarea' = 'text';
  @Input() placeholder: string = '';
  @Input() label: string = '';
  @Input() readonly: boolean = false;
  @Input() min?: number;
  @Input() max?: number;
  @Input() maxlength?: number;
  @Input() required: boolean = false;
  
  @Output() save = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  isEditing = false;
  editValue: any = '';
  originalValue: any = '';

  constructor() {
    addIcons({ checkmark, close, create });
  }

  ngOnInit() {
    this.originalValue = this.value;
    this.editValue = this.value;
  }

  startEdit() {
    if (this.readonly) return;
    
    this.isEditing = true;
    this.editValue = this.value;
    this.originalValue = this.value;
  }

  saveEdit() {
    if (this.required && (!this.editValue || this.editValue.toString().trim() === '')) {
      return;
    }

    let processedValue = this.editValue;
    
    if (this.type === 'number' || this.type === 'currency') {
      processedValue = parseFloat(this.editValue);
      if (isNaN(processedValue)) {
        return;
      }
    }

    this.value = processedValue;
    this.isEditing = false;
    this.save.emit(processedValue);
  }

  cancelEdit() {
    this.editValue = this.originalValue;
    this.isEditing = false;
    this.cancel.emit();
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && this.type !== 'textarea') {
      this.saveEdit();
    } else if (event.key === 'Escape') {
      this.cancelEdit();
    }
  }

  getDisplayValue(): string {
    if (this.type === 'currency') {
      return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'EUR'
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