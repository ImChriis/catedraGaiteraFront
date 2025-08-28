import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentsService } from '../services/payments.service';
import { EventsService } from '../services/events.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-invoice',
  imports: [
    DatePipe
  ],
  templateUrl: './invoice.component.html',
  styleUrl: './invoice.component.scss'
})
export class InvoiceComponent implements OnInit{
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private paymentsService = inject(PaymentsService);
  private eventsService = inject(EventsService);
  noDocumento!: number;
  idEvento!: number;
  nombre!: string;
  lugar!: string;
  fecha!: string;
  hora!: string;


  // Variable para almacenar los eventos del usuario
  userEvents: any[] = [];

ngOnInit(): void {
  this.route.params.subscribe(params => {
    console.log('Parámetros capturados:', params);

    // Determinar si la ruta actual es `invoices` o `invoice`
    const currentRoute = this.router.url;
    console.log('Ruta actual:', currentRoute);

    if (currentRoute.includes('invoices')) {
      // Si la ruta incluye `invoices`, el parámetro es `idDetalle`
      const idDetalle = params['idDetalles'];
      console.log('idDetalle capturado:', idDetalle);

      if (!idDetalle) {
        console.error('El parámetro idDetalle no es válido.');
        return;
      }

      // Procesar lógica con idDetalle
      this.processPaymentDetailsByIdDetalle(idDetalle);
    } else if (currentRoute.includes('invoice')) {
      // Si la ruta incluye `invoice`, el parámetro es `noDocumento`
      const rawNoDocumento = params['noDocumento'];
      console.log('Valor bruto del parámetro noDocumento:', rawNoDocumento);

      this.noDocumento = +rawNoDocumento.replace(':', ''); // Limpia el parámetro y conviértelo a número
      console.log('Valor limpio del parámetro noDocumento:', this.noDocumento);

      if (isNaN(this.noDocumento)) {
        console.error('El parámetro noDocumento no es válido.');
        return;
      }

      // Procesar lógica con noDocumento
      this.getPaymentsByNoDocumento(this.noDocumento);
    } else {
      console.error('Ruta no válida.');
    }
  });
}

processPaymentDetailsByIdDetalle(idDetalle: string): void {
  this.paymentsService.getPaymentsByDetails().subscribe(payments => {
    console.log('Pagos obtenidos:', payments);

    // Buscar el noDocumento dentro del array usando idDetalle
    const payment = payments.find(p => p.idDetalle === idDetalle);
    if (payment) {
      console.log('Pago encontrado:', payment);

      // Usar el noDocumento del pago encontrado
      this.noDocumento = +payment.noDocumento;
      console.log('noDocumento actualizado:', this.noDocumento);

      // Ejecutar la lógica existente con el noDocumento actualizado
      this.getPaymentsByNoDocumento(this.noDocumento);
    } else {
      console.error('No se encontró un pago con idDetalle:', idDetalle);
    }
  });
}

  getPaymentsByNoDocumento(noDocumento: number): void {
    this.paymentsService.getPaymentsByNoDocumento(noDocumento).subscribe(
      (response: any) => {
        console.log('Pagos asociados al documento:', response);
        this.idEvento = response.idEvento;
        console.log('ID del evento asociado al pago:', this.idEvento);

        this.eventsService.getEventsById(this.idEvento).subscribe({
          next: (event: any) => {
            console.log("Evento recibido: ", event);
            this.nombre = event.nombre;
            this.lugar = event.lugar;
            this.fecha = event.fecha;
            this.hora = event.hora;
          }
        })
      },
      (error) => {
        console.error('Error al obtener los pagos asociados al documento:', error);
      }
    );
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
}
