import { Component, inject, OnInit } from '@angular/core';
import { PaymentsService } from '../../@core/services/payments.service';
import { EventsService } from '../../@core/services/events.service';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment.development';
import { ButtonModule } from 'primeng/button';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { ShoppingPaymentComponent } from './components/shopping-payment/shopping-payment.component';

@Component({
  selector: 'app-shopping',
  imports: [
    CommonModule,
    ButtonModule
  ],
  templateUrl: './shopping.component.html',
  styleUrl: './shopping.component.scss'
})
export class ShoppingComponent implements OnInit {
  private paymentsService = inject(PaymentsService);
  private eventsService = inject(EventsService);
 private dialogService = inject(DialogService)
  userId!: number;
  idPayment!: number;
  userEvents: any[] = []; // Aquí se almacenarán los eventos del usuario
  apiImg: string = environment.apiImg;
  ref: DynamicDialogRef | undefined;
  isModalOpen = false;
  nombre!: string;


  ngOnInit(): void {
    //del objeto de user del localStorage obtern el idUsario
    const user = localStorage.getItem('user');
    if(user){
      const userObj = JSON.parse(user);
      this.userId = userObj.idUsuario; // Asegúrate de que el objeto tenga la propiedad idUsuario
    }

    this.loadUserEvents();
  }

  loadUserEvents(): void {
    this.paymentsService.getPaymentByUserId(this.userId).subscribe((payments: any[]) => {
      const eventRequests = payments.map(payment =>
        this.eventsService.getEventsById(payment.idEvento).toPromise().then(event => ({
          ...event,
          payment
        }))
      );
  
      // Espera a que todas las solicitudes de eventos se completen
      Promise.all(eventRequests).then(events => {
        this.userEvents = events; // Almacena los eventos con idCabecera en el arreglo
        console.log('Eventos del usuario:', this.userEvents);
      }).catch(error => {
        console.error('Error al cargar los eventos:', error);
      });
    });
  }

  showPayment(payment: number): void {
    this.isModalOpen = true;
    this.ref = this.dialogService.open(ShoppingPaymentComponent, {
      width: '30%',
      modal: true,
      closable: true,
      data: {
        event: this.userEvents,
        payment: payment // Pasa el idCabecera al modal
      },
      breakpoints: {
        '960px': '75vw',
        '640px': '90vw',
      },
      styleClass: 'custom-dialog'
    });
  
    this.ref.onClose.subscribe(() => {
      this.isModalOpen = false;
    });
  }
}
