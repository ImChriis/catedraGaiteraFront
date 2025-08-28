import { Component, inject, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { EventsService } from '../../@core/services/events.service';
import { DialogService, DynamicDialogModule, DynamicDialogRef } from 'primeng/dynamicdialog';
import { map, Observable, Subscription } from 'rxjs';
import { CreateEventComponent } from './components/create-event/create-event.component';
import { UpdateEventComponent } from './components/update-event/update-event.component';
import { AsyncPipe, CommonModule, DatePipe } from '@angular/common';
import { InputText } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { BadgeModule } from 'primeng/badge';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ViewEventComponent } from './components/view-event/view-event.component';
import { CheckboxModule } from 'primeng/checkbox';
import { ConfirmComponent } from './components/confirm/confirm.component';
import { NavigationStart, Router } from '@angular/router';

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

export enum EventStatus {
  activo = 'Activo',
  inactivo = 'Inactivo',
}

export enum destacarStatus{
  si = 'Si',
  no = 'No',
}

@Component({
  selector: 'app-events',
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
    AsyncPipe,
    CheckboxModule,
    DatePipe
  ],
  templateUrl: './events.component.html',
  styleUrl: './events.component.scss'
})
export class EventsComponent implements OnInit{
  private eventService = inject(EventsService);
  private messageService = inject(MessageService);
  private dialogService = inject(DialogService);
  private routerSubscription!: Subscription; // Para almacenar la suscripción al evento del router
  private router = inject(Router);
  events$!: Observable<Event[]>;
  isModalOpen = false;
  ref: DynamicDialogRef | undefined;
  eventStatus = EventStatus;
  destacarStatus = destacarStatus;
  selectedEvents: any[] = [];


  
  status = [
    {
      status: EventStatus.activo,
      severity: 'success',
    },
    {
      status: EventStatus.inactivo,
      severity: 'danger',
    }
  ]
  
  ngOnInit(){
    this.events$ = this.eventService.getEvents().pipe(
      // Filtra solo los eventos con visibilidad = 'visible'
      map(events => events
        .filter(event => event.visibilidad === 'visible')
        .slice()
        .sort((a, b) => b.idEvento - a.idEvento)
      )
    );

    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        console.log('Navegación detectada, cerrando el modal...');
        this.ref?.close(); // Cerrar el modal si está abierto
        this.isModalOpen = false; // Cerrar el modal al cambiar de página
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

onSelectionChange(event: any) {
    console.log('Seleccionados:', this.selectedEvents);
  }

  verSeleccionados() {
  console.log('Seleccionados:', this.selectedEvents);
}

  showCreateEvent(){
    this.isModalOpen = true;
    this.ref = this.dialogService.open(CreateEventComponent, {
      width: '50%',
      modal: true,
      closable: true,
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

  showUpdateEvent(event: Event) {
    console.log(event);
    this.isModalOpen = true;
    this.ref = this.dialogService.open(UpdateEventComponent, {
      width: '55vw',
      height: '90vh',
      modal: true,
      closable: true,
      data: { event },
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

  viewEvent(event: Event) {
    console.log(event);
    this.isModalOpen = true;
    this.ref = this.dialogService.open(ViewEventComponent, {
      width: '55vw',
      modal: true,
      closable: true,
      data: { event },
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

  showConfirmModal(event: Event) {
    console.log(event);
    this.isModalOpen = true;
    this.ref = this.dialogService.open(ConfirmComponent, {
      header: '¿Seguro que desea eliminar este evento?',
      width: '55vw',
      modal: true,
      closable: true,
      data: { 
        event,
        selectedEvents: this.selectedEvents 
      },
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
}
