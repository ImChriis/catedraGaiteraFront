import { Component, inject, OnInit } from '@angular/core';
import { PaymentsService } from '../../@core/services/payments.service';
import { map, Observable, Subscription } from 'rxjs';
import { TableModule } from 'primeng/table';
import { AsyncPipe, CommonModule } from '@angular/common';
import { InputText } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { BadgeModule } from 'primeng/badge';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DialogService, DynamicDialogModule, DynamicDialogRef } from 'primeng/dynamicdialog';
import { PaymentViewComponent } from './components/payment-view/payment-view.component';
import { ViewComponent } from './components/view/view.component';
import { MessageService } from 'primeng/api';
import { ReportsComponent } from './components/reports/reports.component';
import { NavigationStart, Router } from '@angular/router';

  export interface Payment {
    idEvento: number;
    nombre: string;
    descripcion: string;
    lugar: string;
    idLugar: number;
    fecha: Date;
    hora: Date;
    tipo: string;
    estatus: string;
    imagen: string;
    costo: number;
    impuesto: number;
    noDocumento: number;
  }

  export enum PaymentStatus { 
    aprobado = 'Aprobado',
    rechazado = 'Rechazado',
    enEspera = 'En espera',
  }

@Component({
  selector: 'app-payments',
  imports: [
    TableModule,
    CommonModule,
    InputText,
    ButtonModule,
    DialogModule,
    BadgeModule,
    ReactiveFormsModule,
    FormsModule,
    DynamicDialogModule,
    AsyncPipe
  ],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.scss'
})
export class PaymentsComponent implements OnInit{
  private paymentsService = inject(PaymentsService);
  private dialogService = inject(DialogService);
  private messageService = inject(MessageService);
  private routerSubscription!: Subscription;
  private router = inject(Router);
  payments$!: Observable<Payment[]>;
  ref: DynamicDialogRef | undefined
  isModalOpen = false;
  paymentStatus = PaymentStatus;

  status = [
    {
      status: PaymentStatus.aprobado,
      severity: 'success',
    },
    {
      status: PaymentStatus.rechazado,
      severity: 'danger',
    },
    {
      status: PaymentStatus.enEspera,
      severity: 'warn',
    }
  ]

  ngOnInit(): void {
    this.payments$ = this.paymentsService.getPayments().pipe(
      map(payments => {
          console.log('Payments:', payments); // Verifica que los pagos se estén obteniendo correctamente
          return payments.slice().sort((a, b) => b.idCabecera - a.idCabecera) // Orden descendente: más nuevos arriba
        }
      )
    );

    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.ref?.close(); // Cierra el modal si se navega a otra ruta
      }
    });
  }

   formatTime(time: string): string {
    if (!time) return '';
  
    // Divide la hora en partes (HH:mm:ss)
    const [hours, minutes, seconds] = time.split(':').map(Number);
  
    // Determina AM o PM
    const ampm = hours >= 12 ? 'PM' : 'AM';
  
    // Convierte a formato de 12 horas
    const formattedHours = hours % 12 || 12; // La hora 0 debe ser 12
  
    // Formatea los minutos con dos dígitos
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
  
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  }

  deletePayment(payment: Payment) {
    const id = payment.noDocumento; // Cambia 'idPayment' según el nombre del identificador en tu modelo
    this.paymentsService.deletePayment(id).subscribe(() => {
      this.payments$ = this.paymentsService.getPayments().pipe(
        map(payments => payments.slice().sort((a, b) => b.idEvento - a.idEvento)) // Cambia 'idPayment' según tu modelo
      );
      this.messageService.add({ severity: 'success', summary: 'Pago eliminado', detail: 'Pago eliminado con éxito' });
    });
  }

  showPayment(payment: Payment): void {
    console.log('Selected payment:', payment);
    this.isModalOpen = true;
    this.ref = this.dialogService.open(PaymentViewComponent, {
      width: '50%',
      height: '80%',
      modal: true,
      closable: true,
      data: { payment },
      breakpoints:{
        '960px': '75vw',
        '640px': '90vw',
      },
      styleClass: 'custom-dialog'
    });

    this.ref.onClose.subscribe(() => {
      this.isModalOpen = false;
    });
  }

  viewPayment(payment: Payment): void {
    console.log('Selected payment:', payment);
    this.isModalOpen = true;
    this.ref = this.dialogService.open(ViewComponent, {
      width: '50%',
      modal: true,
      closable: true,
      data: { payment },
      breakpoints:{
        '960px': '75vw',
        '640px': '90vw',
      },
      styleClass: 'custom-dialog'
    });

    this.ref.onClose.subscribe(() => {
      this.isModalOpen = false;
    });
  }

    openReportsModal() {
      this.isModalOpen = true;
      this.ref = this.dialogService.open(ReportsComponent, {
        header: '¿Como te gustaria tu reporte?',
        width: '35vw',
        modal: true,
        closable: true,
        breakpoints: {
          '960px': '75vw',
          '640px': '90vw'
        },
        styleClass: 'custom-dialog'
      });
  
      this.ref.onClose.subscribe(() => {
        this.isModalOpen = false;
      });
    }
}
