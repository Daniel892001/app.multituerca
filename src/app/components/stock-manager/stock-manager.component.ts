import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonButton, IonIcon, IonBadge, IonChip, IonInput 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, remove, warning, checkmark } from 'ionicons/icons';

@Component({
  selector: 'app-stock-manager',
  templateUrl: './stock-manager.component.html',
  styleUrls: ['./stock-manager.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonButton,
    IonIcon,
    IonBadge,
    IonChip,
    IonInput
  ]
})
export class StockManagerComponent {
  @Input() productId!: number;
  @Input() currentStock: number = 0;
  @Input() minStock: number = 5;
  @Input() readonly: boolean = false;
  
  @Output() stockUpdate = new EventEmitter<{
    productId: number;
    newStock: number;
    oldStock: number;
  }>();

  isEditing = false;
  editStock: number = 0;

  constructor() {
    addIcons({ add, remove, warning, checkmark });
  }

  get isLowStock(): boolean {
    return this.currentStock <= this.minStock;
  }

  get stockColor(): string {
    if (this.currentStock === 0) return 'danger';
    if (this.isLowStock) return 'warning';
    return 'success';
  }

  get stockStatus(): string {
    if (this.currentStock === 0) return 'Sin stock';
    if (this.isLowStock) return 'Stock bajo';
    return 'En stock';
  }

  startEdit() {
    if (this.readonly) return;
    this.isEditing = true;
    this.editStock = this.currentStock;
  }

  saveEdit() {
    if (this.editStock < 0) {
      this.editStock = 0;
    }
    
    if (this.editStock !== this.currentStock) {
      this.stockUpdate.emit({
        productId: this.productId,
        newStock: this.editStock,
        oldStock: this.currentStock
      });
    }
    
    this.isEditing = false;
  }

  cancelEdit() {
    this.editStock = this.currentStock;
    this.isEditing = false;
  }

  adjustStock(adjustment: number) {
    if (this.readonly) return;
    
    const newStock = Math.max(0, this.currentStock + adjustment);
    
    if (newStock !== this.currentStock) {
      this.stockUpdate.emit({
        productId: this.productId,
        newStock: newStock,
        oldStock: this.currentStock
      });
    }
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.saveEdit();
    } else if (event.key === 'Escape') {
      this.cancelEdit();
    }
  }
}