import { Component, inject, OnInit } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { PaymentsService } from '../../../../@core/services/payments.service';
import { InputText } from 'primeng/inputtext';

@Component({
  selector: 'app-shopping-payment',
  imports: [
],
  templateUrl: './shopping-payment.component.html',
  styleUrl: './shopping-payment.component.scss'
})
export class ShoppingPaymentComponent implements OnInit {
  private dialogConfig = inject(DynamicDialogConfig);
  private paymentService = inject(PaymentsService)
  payment: any = this.dialogConfig.data.payment; // Asegúrate de que el objeto tenga la estructura correcta
  event: any = this.dialogConfig.data.event;

  // Variables para los datos del pago
  bancoEmisor: string = '';
  bancoReceptor: string = '';
  comprobante: string = '';
  descuento: string = '';
  estado: string = '';
  fecha: string = '';
  fechaTransferencia: string = '';
  hora: string = '';
  idCabecera: number = 0;
  idEvento: number = 0;
  idUsuario: number = 0;
  impuesto: string = '';
  impuestoBaseImponible: string = '';
  montoDolar: string = '';
  noDocumento: number = 0;
  porcentaje_igtf: string = '';
  porcentaje_iva: string = '';
  referencia: number = 0;
  subtotal_general: string = '';
  tasaDolar: string = '';
  totalBaseImponible: string = '';
  totalExcento: string = '';
  totalGeneral: string = '';
  total_igtf: string = '';
  cantidad: number = 0;

  nombreEvento!: string;

  ngOnInit(): void {
    console.log(this.event);

    this.nombreEvento = this.event[0].nombre;
    console.log('Nombre del evento:', this.nombreEvento);

    const payment = this.dialogConfig.data.payment;

    // Asignar valores a las variables
    this.bancoEmisor = payment.bancoEmisor;
    this.bancoReceptor = payment.bancoReceptor;
    this.comprobante = payment.comprobante;
    this.descuento = payment.descuento;
    this.estado = payment.estado;
    this.fecha = payment.fecha;
    this.fechaTransferencia = payment.fechaTransferencia;
    this.hora = payment.hora;
    this.idCabecera = payment.idCabecera;
    this.idEvento = payment.idEvento;
    this.idUsuario = payment.idUsuario;
    this.impuesto = payment.impuesto;
    this.impuestoBaseImponible = payment.impuestoBaseImponible;
    this.montoDolar = payment.montoDolar;
    this.noDocumento = payment.noDocumento;
    this.porcentaje_igtf = payment.porcentaje_igtf;
    this.porcentaje_iva = payment.porcentaje_iva;
    this.referencia = payment.referencia;
    this.subtotal_general = payment.subtotal_general;
    this.tasaDolar = payment.tasaDolar;
    this.totalBaseImponible = payment.totalBaseImponible;
    this.totalExcento = payment.totalExcento;
    this.totalGeneral = payment.totalGeneral;
    this.total_igtf = payment.total_igtf;

    console.log('Datos del pago:', payment);

    this.getDetailsByNoDocumento(this.noDocumento);
  }


getDetailsByNoDocumento(noDocumento: number): void {
  this.paymentService.getDetailsByNoDocumento(noDocumento).subscribe((response: any) => {
    console.log('Respuesta de la API:', response); // Inspecciona la respuesta aquí

    // Convierte el objeto en un arreglo si tiene propiedades numeradas
    const items = Array.isArray(response) ? response : Object.values(response);

    if (Array.isArray(items)) {
      // Sumar la cantidad total de todos los ítems
      this.cantidad = items.reduce((total, item) => total + (item.cantidad || 0), 0);
      console.log('Cantidad total:', this.cantidad);
    } else {
      console.error('La respuesta no es un arreglo ni un objeto válido:', response);
      this.cantidad = 0; // Manejo de error: asignar 0 si no es un arreglo
    }
  }, error => {
    console.error('Error al obtener los detalles:', error);
    this.cantidad = 0; // Manejo de error: asignar 0 en caso de error
  });
}
}
