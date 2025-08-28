import { Component, inject, OnInit } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CommonModule, DatePipe } from '@angular/common';
import { PaymentsService } from '../../../../@core/services/payments.service';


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
}

@Component({
  selector: 'app-view',
  imports: [
    DatePipe,
    CommonModule
  ],
  templateUrl: './view.component.html',
  styleUrl: './view.component.scss'
})
export class ViewComponent implements OnInit{
  private dialogConfig = inject(DynamicDialogConfig);
  private paymentsService = inject(PaymentsService);
  payment: any = this.dialogConfig.data.payment;
  apiImg = 'https://catedragaitera.com/catedraGaiteraBack/img/comprobantes';


  // Variables para cada propiedad del pago
  idCabecera!: string;
  noDocumento!: string;
  fecha!: Date;
  hora!: Date;
  idUsuario!: string;
  banco!: string;
  comprobante!: string;
  descuento!: string;
  estado!: string;
  eventoDescripcion!: string;
  eventoFecha!: string;
  eventoHora!: string;
  eventoLugar!: string;
  eventoNombre!: string;
  fechaTransferencia!: string;
  impuesto!: number;
  impuestoBaseImponible!: string;
  montoDolar!: string;
  porcentajeIgtf!: string;
  porcentajeIva!: string;
  referencia!: string;
  subtotalGeneral!: string;
  tasaDolar!: string;
  totalBaseImponible!: string;
  totalExcento!: string;
  totalGeneral!: string;
  totalIgtf!: string;
  usuarioApellido!: string;
  usuarioCorreo!: string;
  usuarioIdentificacion!: string;
  usuarioNombre!: string;
  amount!: number;

  isZoomed: boolean = false;
  isModalOpen: boolean = false;

  ngOnInit(): void {
    // Asignar valores del pago a las variables
    const {
      idCabecera,
      noDocumento,
      fecha,
      hora,
      idUsuario,
      banco,
      comprobante,
      descuento,
      estado,
      evento_descripcion,
      evento_fecha,
      evento_hora,
      evento_lugar,
      evento_nombre,
      fechaTransferencia,
      impuesto,
      impuestoBaseImponible,
      montoDolar,
      porcentaje_igtf,
      porcentaje_iva,
      referencia,
      subtotal_general,
      tasaDolar,
      totalBaseImponible,
      totalExcento,
      totalGeneral,
      total_igtf,
      usuario_apellido,
      usuario_correo,
      usuario_identificacion,
      usuario_nombre
    } = this.payment;

    this.idCabecera = idCabecera;
    this.noDocumento = noDocumento;
    this.fecha = fecha;
    this.hora = hora;
    this.idUsuario = idUsuario;
    this.banco = banco
    this.comprobante = comprobante;
    this.descuento = descuento;
    this.estado = estado;
    this.eventoDescripcion = evento_descripcion;
    this.eventoFecha = evento_fecha;
    this.eventoHora = evento_hora;
    this.eventoLugar = evento_lugar;
    this.eventoNombre = evento_nombre;
    this.fechaTransferencia = fechaTransferencia;
    this.impuesto = impuesto;
    this.impuestoBaseImponible = impuestoBaseImponible;
    this.montoDolar = montoDolar;
    this.porcentajeIgtf = porcentaje_igtf;
    this.porcentajeIva = porcentaje_iva;
    this.referencia = referencia;
    this.subtotalGeneral = subtotal_general;
    this.tasaDolar = tasaDolar;
    this.totalBaseImponible = totalBaseImponible;
    this.totalExcento = totalExcento;
    this.totalGeneral = totalGeneral;
    this.totalIgtf = total_igtf;
    this.usuarioApellido = usuario_apellido;
    this.usuarioCorreo = usuario_correo;
    this.usuarioIdentificacion = usuario_identificacion;
    this.usuarioNombre = usuario_nombre;

    console.log('Payment a actualizar:', this.payment);
    console.log('Nombre del usuario:', this.usuarioNombre);
    console.log('Evento asociado:', this.eventoNombre);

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

  toggleImageZoom(): void {
    this.isZoomed = !this.isZoomed;
  }

  openImageModal(): void {
    this.isModalOpen = true;
  }

  closeImageModal(): void {
    this.isModalOpen = false;
  }
}
