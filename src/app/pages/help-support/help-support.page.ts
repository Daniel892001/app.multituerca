import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem,
  IonLabel, IonIcon, IonButton
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  helpCircle, call, mail, location, time, business
} from 'ionicons/icons';

@Component({
  selector: 'app-help-support',
  templateUrl: './help-support.page.html',
  styleUrls: ['./help-support.page.scss'],
  standalone: true,
  imports: [
    IonButton, IonIcon, IonLabel, IonItem, IonList, IonCardContent, IonCardTitle, IonCardHeader, IonCard,
    IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar, 
    CommonModule, FormsModule
  ]
})
export class HelpSupportPage implements OnInit {

  constructor() {
    addIcons({
      helpCircle, call, mail, location, time, business
    });
  }

  ngOnInit() {
  }

}