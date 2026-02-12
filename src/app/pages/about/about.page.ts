import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem,
  IonLabel, IonIcon
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  car, informationCircle, star, storefront, people, analytics, location,
  business, carSport, globe, codeSlash, mail, call
} from 'ionicons/icons';

@Component({
  selector: 'app-about',
  templateUrl: './about.page.html',
  styleUrls: ['./about.page.scss'],
  standalone: true,
  imports: [
    IonIcon, IonLabel, IonItem, IonList, IonCardContent, IonCardTitle, IonCardHeader, IonCard,
    IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule
  ]
})
export class AboutPage implements OnInit {

  constructor() {
    addIcons({
      car, informationCircle, star, storefront, people, analytics, location,
      business, carSport, globe, codeSlash, mail, call
    });
  }

  ngOnInit() {
  }

}