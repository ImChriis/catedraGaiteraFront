import { Component, inject, OnInit } from '@angular/core';
import { PaymentsService } from '../../../../@core/services/payments.service';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { DropdownModule } from 'primeng/dropdown';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';


  export interface Payment {
    idEvento: number;
    nombre: string;
    descripcion: string;
    lugar: string;
    idLugar: number;
    fecha: Date;
    hora: Date;
    tipo: string;
    estado: string;
    imagen: string;
    costo: number;
    impuesto: number;
  }

export interface PaymentForm{
  estado: FormControl<string>;
}

 export enum PaymentStatus { 
    aprobado = 'Aprobado',
    rechazado = 'Rechazado',
    enEspera = 'En espera',
  }


@Component({
  selector: 'app-payment-view',
  imports: [
    DropdownModule,
    BadgeModule,
    ReactiveFormsModule,
    ButtonModule,
    InputText,
    CommonModule
  ],
  templateUrl: './payment-view.component.html',
  styleUrl: './payment-view.component.scss'
})
export class PaymentViewComponent implements OnInit{
  private paymentsService = inject(PaymentsService);
  private messageService = inject(MessageService);
  private dialogConfig = inject(DynamicDialogConfig);
  private dialogRef = inject(DynamicDialogRef);
  private fb = inject(FormBuilder);
  apiImg = 'https://catedragaitera.com/catedraGaiteraBack/img/comprobantes';
  ref: DynamicDialogRef | undefined;
  payment: Payment = this.dialogConfig.data.payment;
  paymentStatus = PaymentStatus;
  nombre!: string;
  apellido!: string;
  cedula!: string;
  descripcion!: string;
  fecha!: string;
  hora!: string;
  lugar!: string;
  noDocumento!: string;
  total!: string;
  referencia!: string;
  imagen!: string;
  banco!: string;
  amount!: number;
  isModalOpen: boolean = false;

  paymentForm: FormGroup<PaymentForm> = this.fb.group({
    estado: new FormControl('En espera', { nonNullable: true })
  });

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
  ];

  ngOnInit(): void {
    console.log('Payment a actualizar:', this.payment);
    this.paymentForm.patchValue(this.payment);

    this.nombre = this.dialogConfig.data.payment.usuario_nombre;
    this.apellido = this.dialogConfig.data.payment.usuario_apellido;
    this.cedula = this.dialogConfig.data.payment.usuario_identificacion;
    this.descripcion = this.dialogConfig.data.payment.evento_nombre;
    this.fecha = this.dialogConfig.data.payment.evento_fecha;
    this.hora = this.dialogConfig.data.payment.evento_hora;
    this.lugar = this.dialogConfig.data.payment.evento_lugar;
    this.noDocumento = this.dialogConfig.data.payment.noDocumento;
    this.total = this.dialogConfig.data.payment.totalGeneral;
    this.referencia = this.dialogConfig.data.payment.referencia;
    this.imagen = this.dialogConfig.data.payment.comprobante;
    this.banco = this.dialogConfig.data.payment.banco;

    console.log(this.dialogConfig.data);

    this.paymentsService.getDetailsByNoDocumento(parseInt(this.noDocumento)).subscribe((details: any) => {
      console.log('Detalles del pago:', details);
    
      // Verificar si details es un array
      if (Array.isArray(details)) {
        this.amount = details.length; // Si es un array, usa .length
      } else {
        this.amount = Object.keys(details).length; // Si es un objeto, usa Object.keys().length
      }
    
      console.log('Cantidad de detalles:', this.amount);
    });
  }

  onSubmit(){
    if(this.paymentForm.valid){
      const updatedPayment = {
        noDocumento: this.dialogConfig.data.payment.noDocumento,
        ...this.paymentForm.value,
      }

      this.paymentsService.updatePayment(updatedPayment).subscribe({
        next: (response) => {
          this.messageService.add({severity: 'success', summary: 'Pago actualizado', detail: 'El pago se ha actualizado correctamente'});
          this.dialogRef.close(true);
          window.location.reload();
        },
        error: (error) => {
          this.messageService.add({severity: 'error', summary: 'Error al actualizar pago', detail: error.message});
        }
      });
    }
  }


  openImageModal(): void {
    this.isModalOpen = true;
  }

  closeImageModal(): void {
    this.isModalOpen = false;
  }
}
