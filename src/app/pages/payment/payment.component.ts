import { CommonModule, Time, Location } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { FileUploadModule } from 'primeng/fileupload';
import { MessageService } from 'primeng/api';
import { PaymentsService } from '../../@core/services/payments.service';
import { forkJoin, last } from 'rxjs';
import { ConfigurationService } from '../../@core/services/configuration.service';
import { ConfirmComponent } from './components/confirm/confirm.component';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';

export interface banks{
  name: string;
  value: string;
}

export interface bankPay{
  name: string;
  value: string;
}

interface UploadEvent {
    originalEvent: Event;
    files: File[];
}

export interface PaymentData {
  noDocumento: number;
  fecha: Date;
  hora: string;
  idUsuario: number;
  idEvento: number;
  totalBaseImponible: number;
  impuestoBaseImponible: number;
  totalExcento: number;
  descuento: number;
  subtotal_general: number;
  porcentaje_igtf: number;
  total_igtf: number;
  impuesto: number;
  porcentaje_iva: number;
  totalGeneral: number;
  tasaDolar: number;
  montoDolar: number;
  comprobante: File;
  banco: string;
  referencia: number;
  fechaTransferencia: Date
  estado: string;
}

export interface PaymentForm{
  noDocumento: FormControl<number>;
  fecha: FormControl<Date>;
  hora: FormControl<string>;
  idUsuario: FormControl<number>;
  idEvento: FormControl<number>;
  totalBaseImponible: FormControl<number>;
  impuestoBaseImponible: FormControl<number>;
  totalExcento: FormControl<number>;
  descuento: FormControl<number>;
  subtotal_general: FormControl<number>;
  porcentaje_igtf: FormControl<number>;
  total_igtf: FormControl<number>;
  impuesto: FormControl<number>;
  porcentaje_iva: FormControl<number>;
  totalGeneral: FormControl<number>;
  tasaDolar: FormControl<number>;
  montoDolar: FormControl<number>;
  comprobante: FormControl<File | null>;
  banco: FormControl<string>;
  referencia: FormControl<number | null>;
  fechaTransferencia: FormControl<Date>;
  estado: FormControl<string>;

  totalBase: FormControl<number>;
  impuestoCalculado: FormControl<number>;
  total: FormControl<number | null>; // Cambiado a null para permitir que se calcule más tarde
  tasaDolarEvento: FormControl<number>;
  totalDolarEvento: FormControl<number>;
  precio: FormControl<number>;
}

export interface detailForm{
  idCabecera: FormControl<number>;
  noDocumento: FormControl<number>;
  idEvento: FormControl<number>;
  cantidad: FormControl<number>;
  idZona: FormControl<number>;
}

@Component({
  selector: 'app-payment',
  imports: [
    ButtonModule,
    FormsModule,
    InputText,
    CommonModule,
    FileUploadModule,
    ReactiveFormsModule
  ],
  templateUrl: './payment.component.html',
  styleUrl: './payment.component.scss'
})
export class PaymentComponent implements OnInit{
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);
  private paymentService = inject(PaymentsService);
  private configService = inject(ConfigurationService);
  private dialogService = inject(DialogService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private location = inject(Location);
  idEvento: number | undefined;
  id!: number;
  bank: banks[] = [];
  selectedBanks: banks | undefined;
  bankPay: bankPay[] = [];
  selectedBankPay: bankPay | undefined;
  name: string | undefined;
  total!: number
  noDocumento!: number;
  tasaDolar!: number;
  ref: DynamicDialogRef | undefined;
  isModalOpen = false;

  paymentForm: FormGroup<PaymentForm> = this.fb.group({
      noDocumento: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      fecha: new FormControl(new Date(), { nonNullable: true, validators: [Validators.required] }),
      hora: new FormControl(this.getCurrentTime(), { nonNullable: true, validators: [Validators.required] }), // Solo la hora
      idUsuario: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      idEvento: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      totalBaseImponible: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      impuestoBaseImponible: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      totalExcento: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      descuento: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      subtotal_general: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      porcentaje_igtf: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      total_igtf: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      impuesto: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      porcentaje_iva: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      totalGeneral: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      tasaDolar: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      montoDolar: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      comprobante: new FormControl(null as File | null, { nonNullable: true, validators: [Validators.required] }),
      banco: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      referencia: new FormControl<number | null>(null, { nonNullable: true, validators: [Validators.required] }),
      fechaTransferencia: new FormControl(new Date(), { nonNullable: true, validators: [Validators.required] }),
      estado: new FormControl('En espera', { nonNullable: true, validators: [Validators.required] }),

      totalBase: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      impuestoCalculado: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      total: new FormControl<number | null>(null, { nonNullable: true, validators: [Validators.required] }),
      tasaDolarEvento: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      totalDolarEvento: new FormControl(0, { nonNullable: true, validators: [Validators.required] }),
      precio: new FormControl(0, { nonNullable: true, validators: [Validators.required] })
    });

  ngOnInit(): void {

    const paymentData = history.state.paymentData;

    
    this.configService.getConfiguration().subscribe({
      next: (config) => {
        this.tasaDolar = parseFloat(config[0].tasa) || 0; // Asegúrate de que tasaDolar sea un número
        console.log('Tasa del dólar obtenida de la configuración:', this.tasaDolar);
    
        // Actualiza el valor en el paymentForm
        this.paymentForm.patchValue({
          tasaDolarEvento: this.tasaDolar
        });
      },
      error: (error) => {
        console.error('Error al obtener la configuración:', error);
      }
    });
    

    if (paymentData) {
      //console.log('Datos recibidos para el pago:', paymentData);
      this.total = paymentData.resumenFactura.totalGeneral || 0; 
      //console.log('Total del pago:', this.total);
    } else {
      console.error('No se recibieron datos para el pago.');
    }
    
    if (paymentData) {
      console.log('Datos recibidos para el pago:', paymentData);
    
      // Combina las operaciones en un flujo secuencial
      forkJoin({
        payments: this.paymentService.getPayments()
      }).subscribe({
        next: ({ payments }) => {
          // Calcula el noDocumento
          const lastPayment = payments.length > 0 ? payments[payments.length - 1] : null;
          this.noDocumento = lastPayment ? parseFloat(lastPayment.noDocumento) + 1 : 1; // Si no hay pagos, comienza en 1
          //console.log('Último noDocumento:', this.noDocumento);
    
          // Actualiza el formulario con noDocumento y otros valores
          this.paymentForm.patchValue({
            noDocumento: this.noDocumento,
            fecha: new Date(), // Fecha actual
            hora: this.getCurrentTime(), // Hora actual
            idUsuario: paymentData.idUsuario || 0, // ID del usuario
            idEvento: paymentData.evento?.id || 0, // ID del evento
            totalBaseImponible: paymentData.resumenFactura?.baseImponible || 0, // Base imponible
            impuestoBaseImponible: paymentData.resumenFactura?.impuestoBaseImponible || 0, // Impuesto sobre base imponible
            totalExcento: paymentData.resumenFactura?.exentos || 0, // Productos exentos
            descuento: paymentData.resumenFactura?.descuento || 0, // Descuento
            subtotal_general: paymentData.resumenFactura?.subtotalGeneral || 0, // Subtotal general
            porcentaje_igtf: paymentData.resumenFactura?.porcentajeIgtf || 0, // Porcentaje IGTF
            total_igtf: paymentData.resumenFactura?.igtf || 0, // Total IGTF
            impuesto: paymentData.resumenFactura?.impuesto || 0, // Impuesto
            porcentaje_iva: parseFloat(paymentData.resumenFactura?.porcentajeIVA) || 0, // Porcentaje IVA
            totalGeneral: paymentData.resumenFactura?.totalGeneral || 0, // Total general
            tasaDolar: paymentData.tasaDolar || 0, // Tasa del dólar
            montoDolar: paymentData.total || 0, // Monto en dólares
            banco: '', // Campo vacío para ser llenado por el usuario
            referencia: null, // Campo vacío para ser llenado por el usuario
            fechaTransferencia: undefined, // Fecha actual
            estado: 'En espera', // Estado predeterminadoo

            totalBase: paymentData.facturaEvento?.totalBase || 0, // Total base
            impuestoCalculado: paymentData.facturaEvento?.impuesto || 0, // Impuesto calculado
            total: null, // Total calculado
            totalDolarEvento: paymentData.facturaEvento.totalDolar || 0, // Total en dólares del evento
            precio: paymentData.facturaEvento.totalBase || 0 // Precio del evento
          });
    
          console.log('Formulario de pago inicializado:', this.paymentForm.value);
        },
        error: (err) => {
          console.error('Error al obtener los pagos:', err);
          // Si hay un error, establece un valor predeterminado para noDocumento
          this.noDocumento = 1;
          this.paymentForm.patchValue({
            noDocumento: this.noDocumento
          });
        }
      });
    
      this.idEvento = Number(this.route.snapshot.paramMap.get('id'));
    }

    this.idEvento = Number(this.route.snapshot.paramMap.get('id'));
    this.id = this.idEvento;
  }

  private getCurrentTime(): string {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0'); // Asegura que tenga 2 dígitos
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  }

  onFileSelect(event: any) {
    const file = event.target.files && event.target.files.length > 0 ? event.target.files[0] : null;
    if (file) {
      this.paymentForm.get('comprobante')?.setValue(file);
      console.log('Archivo seleccionado:', file);
    }
  }

  formatDate(event: any): void {
    const input = event.target;
    const dateValue = input.value; // Obtiene el valor del input en formato yyyy-mm-dd
    if (dateValue) {
      const [year, month, day] = dateValue.split('-'); // Divide el valor en partes
      const formattedDate = `${day}/${month}/${year}`; // Reorganiza al formato dd/mm/yyyy
      console.log('Fecha formateada:', formattedDate);
      input.value = formattedDate; // Actualiza el valor del input
      const dateParts = formattedDate.split('/'); // Divide el formato dd/mm/yyyy
      const dateObject = new Date(+dateParts[2], +dateParts[1] - 1, +dateParts[0]); // Crea un objeto Date
      this.paymentForm.patchValue({ fechaTransferencia: dateObject }); // Actualiza el formulario
    }
  }
  

  onSubmit() {
    if (this.paymentForm.invalid) {
      console.warn('Formulario inválido:', this.paymentForm.errors);
      // this.messageService.add({
      //   severity: 'warn',
      //   summary: 'Advertencia',
      //   detail: 'Por favor, completa todos los campos requeridos antes de enviar.'
      // });
      // return;
    }
  
    const formValue = this.paymentForm.value;
    const formData = new FormData();
  
    // Agregar valores del formulario al FormData
    Object.entries(formValue).forEach(([key, value]) => {
      if (key === 'comprobante' && value instanceof File) {
        formData.append('comprobante', value); // Agregar el archivo
      } else if (typeof value === 'number') {
        formData.append(key, value.toString());
      } else if (typeof value === 'string') {
        formData.append(key, value);
      } else if (value instanceof Date) {
        formData.append(key, value.toISOString().split('T')[0]); // Formato YYYY-MM-DD
      }
    });
  
    // Verificar que el archivo esté presente
    if (!formValue.comprobante) {
      console.error("El campo 'comprobante' es obligatorio pero no tiene valor.");
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: "El campo 'comprobante' es obligatorio y debe ser proporcionado."
      });
      return;
    }
  
    // Agregar datos adicionales al FormData
    const paymentData = history.state.paymentData;
    if (paymentData?.seleccion && Array.isArray(paymentData.seleccion)) {
      const cantidades: number[] = [];
      const zonas: number[] = [];
      const precios: number[] = [];
      const totalBases: number[] = [];
      const impuestosCalculados: number[] = [];
      const totales: number[] = [];
      const tasasDolarEvento: number[] = [];
      const totalesDolarEvento: number[] = [];
    
      // Construir los arrays y reemplazar valores null por 0
      paymentData.seleccion.forEach((item: any) => {
        cantidades.push(item.cantidad || 0);
        zonas.push(item.idZona || 0);
        precios.push(item.precio || 0);
        totalBases.push(item.totalBase || 0);
        impuestosCalculados.push(item.impuesto || 0);
        totales.push(item.total || 0);
        tasasDolarEvento.push(item.tasaDolar || 0);
        totalesDolarEvento.push(item.totalDolar || 0);
      });
    
      // Agregar los arrays al FormData
      formData.append('cantidad', JSON.stringify(cantidades));
      formData.append('idZona', JSON.stringify(zonas));
      formData.append('precio', JSON.stringify(precios));
      formData.append('totalBase', JSON.stringify(totalBases));
      formData.append('impuestoCalculado', JSON.stringify(impuestosCalculados));
      formData.append('total', JSON.stringify(totales));
      formData.append('tasaDolarEvento', JSON.stringify(tasasDolarEvento));
      formData.append('totalDolarEvento', JSON.stringify(totalesDolarEvento));
    }
    
    // Debug: Verificar el contenido del FormData
    for (const pair of formData.entries()) {
      console.log(pair[0] + ':', pair[1]);
    }
    
    // Enviar el FormData al backend
    this.paymentService.createPayment(formData).subscribe({
      next: (response: any) => {

      // Verificar si el mensaje indica un error
      if (response.mensaje && response.mensaje.startsWith('Error:')) {
        console.error('Error detectado en la respuesta:', response.mensaje);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: response.mensaje // Mostrar el mensaje de error del backend
        });
        return; // Detener la ejecución si hay un error
      }

        console.log('Pago registrado exitosamente:', response);
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'El pago se ha registrado correctamente.'
        });
        this.paymentForm.reset(); // Reiniciar el formulario después de enviar
        this.receivedPayment();
      },
      error: (error) => {
        console.error('Error al registrar el pago:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Hubo un problema al registrar el pago. Por favor, inténtalo de nuevo.'
        });
      }
    });
  }

    receivedPayment() {
      this.isModalOpen = true;
      this.ref = this.dialogService.open(ConfirmComponent, {
        width: '55vw',
        modal: true,
        closable: true,
        breakpoints: {
          '960px': '75vw',
          '640px': '90vw'
        },
        styleClass: 'custom-dialog2'
      });
  
      this.ref.onClose.subscribe(() => {
        this.isModalOpen = false;
      });
    }

  goBack(){
    this.location.back();
  }
}
