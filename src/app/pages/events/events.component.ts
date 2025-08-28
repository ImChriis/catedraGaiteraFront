import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { EventsService } from '../../@core/services/events.service';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { environment } from '../../../environments/environment.development';
import { MessageService } from 'primeng/api';

export interface Event {
  idEvento: number;
  nombre: string;
  descripcion: string;
  fecha: string;
  hora: string;
  lugar: string;
  tipo: string
  imagen: string;
  estatus: string;
  costo: number;
  impuesto: number;
}

@Component({
  selector: 'app-events',
  imports: [
    InputTextModule,
    CommonModule,
    TableModule
  ],
  templateUrl: './events.component.html',
  styleUrl: './events.component.scss'
})
export class EventsComponent implements OnInit{
  private eventsService = inject(EventsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);
  apiImg: string = environment.apiImg;
  idEvento: number | undefined;
  events: Event[] = [];
  nombre: string | undefined;
  lugar: string | undefined;
  fecha: string | undefined;
  mes: string | undefined;
  dia: string | undefined;
  hora: string | undefined;
  descripcion: string | undefined;
  imagen: string | undefined;
  formattedTime: string | undefined;
  dayOfWeek: string | undefined; 
  year!: string;
  id!: number;


  ngOnInit(): void {
    
    this.idEvento = Number(this.route.snapshot.paramMap.get('id'));

    this.eventsService.getEvents().subscribe({
      next: (events: Event[]) => {
        console.log("Events received: ", events);
      },
      error: (error) => {
        console.error("Error fetching events:", error);
      }
    });

    this.eventsService.getEventsById(this.idEvento).subscribe({
      next: (event: any) => {
        console.log("Single event received: ", event);

        this.events = [event.id]; 
        this.nombre = event.nombre; 
        this.lugar = event.lugar; 
        this.fecha = event.fecha; 
        this.descripcion = event.descripcion; 
        this.hora = event.hora; 
        this.imagen = event.imagen;
        this.id = event.idEvento;

        console.log("Event ID: ", this.id);

      if (event.fecha) {
    // Combina la fecha y hora en un string ISO
    const dateTimeString = `${event.fecha}T${event.hora || '00:00:00'}`; // Usa '00:00:00' si no hay hora

    // Crea el objeto Date
    const eventDateTime = new Date(dateTimeString);

    // Ajusta la hora para la zona horaria de Venezuela (UTC-4)
    const offsetVenezuela = -4 * 60; // UTC-4 en minutos
    const localOffset = eventDateTime.getTimezoneOffset(); // Diferencia local en minutos
    const adjustedDate = new Date(eventDateTime.getTime() + (offsetVenezuela - localOffset) * 60 * 1000);

    // Extrae el mes, día y día de la semana ajustados
    this.mes = adjustedDate.toLocaleString('es-VE', { month: 'long' }); // Mes en español
    this.dia = adjustedDate.getDate().toString(); // Día del mes
    this.dayOfWeek = adjustedDate.toLocaleString('es-VE', { weekday: 'long' }); // Día de la semana en español
    this.year = adjustedDate.getFullYear().toString(); // Año

    console.log('Fecha ajustada a Venezuela:', adjustedDate);
    console.log('Mes:', this.mes);
    console.log('Día:', this.dia);
    console.log('Día de la semana:', this.dayOfWeek);
  }


        // --- Format Time ---
        if (event.fecha && event.hora) {
          // Combine date and time to create a valid Date object for time formatting
          const dateTimeString = `${event.fecha}T${event.hora}`;
          const eventDateTime = new Date(dateTimeString);

          // Use toLocaleTimeString for desired format
          // 'es-ES' for Spanish locale (might give 24-hour by default)
          // You can also specify 'en-US' for a clear AM/PM
          this.formattedTime = eventDateTime.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true // Ensures AM/PM format
          });
        }
      },
      error: (error) => {
        console.error("Error fetching event:", error);
      }
    });
  }

    navigateToEventSits(id: number): void {
    const isLoggedIn = !!localStorage.getItem('token'); // O usa tu AuthService si tienes uno

    if (!isLoggedIn) {
      this.messageService.add({
        severity: 'error',
        summary: 'Acceso denegado',
        detail: 'Debes iniciar sesión para ver los asientos.'
      });
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 1500); // Espera 1.5 segundos para mostrar el mensaje
      return;
    }

    this.router.navigate(['home/event/', id, 'sits']);
  }
}
