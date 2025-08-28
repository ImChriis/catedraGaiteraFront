import { AsyncPipe, CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DialogService, DynamicDialogModule, DynamicDialogRef } from 'primeng/dynamicdialog';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { EventsService } from '../../@core/services/events.service';
import { MessageService } from 'primeng/api';
import { map, Observable, Subscription } from 'rxjs';
import { CreateTypeComponent } from './components/create-type/create-type.component';
import { UpdateTypeComponent } from './components/update-type/update-type.component';
import { NavigationStart, Router } from '@angular/router';

export interface EventType {
  idTipoEvento: number;
  descripcion: string;
}

export enum EventTypeStatus {
  activo = 'Activo',
  inactivo = 'Inactivo',
}

@Component({
  selector: 'app-event-types',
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
  templateUrl: './event-types.component.html',
  styleUrl: './event-types.component.scss'
})
export class EventTypesComponent implements OnInit{
  private eventService = inject(EventsService);
  private messageService = inject(MessageService);
  private dialogService = inject(DialogService);
  private router = inject(Router);
  ref: DynamicDialogRef | undefined;
  types$!: Observable<EventType[]>;
  isModalOpen = false;
  eventTypeStatus = EventTypeStatus;

  private routerSubscription!: Subscription;

  status = [
    {
      status: EventTypeStatus.activo,
      severity: 'success',
    },
    {
      status: EventTypeStatus.inactivo,
      severity: 'danger',
    }
  ];

  ngOnInit() {
    this.types$ = this.eventService.getEventsTypes().pipe(
      map(types => types.slice().sort((a: any, b: any) => b.idTipo - a.idTipo))
    )

    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        console.log('Navegación detectada, cerrando el modal...');
        this.ref?.close(); // Cerrar el modal si está abierto
        this.isModalOpen = false; // Cerrar el modal al cambiar de página
      }
    });
  }

  deleteType(type: EventType) {
  const id = type.idTipoEvento;
  this.eventService.deleteEventType(id).subscribe(() => {
    this.types$ = this.eventService.getEventsTypes().pipe(
      map(types => types.slice().sort((a: any, b: any) => b.idTipo - a.idTipo))
    );
    this.messageService.add({ severity: 'success', summary: 'Tipo eliminado', detail: 'Tipo de evento eliminado con éxito' });
  });
}

    showCreateType(){
    this.isModalOpen = true;
    this.ref = this.dialogService.open(CreateTypeComponent, {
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

  showUpdateType(type: EventType) {
    console.log(type);
    this.isModalOpen = true;
    this.ref = this.dialogService.open(UpdateTypeComponent, {
      width: '55vw',
      height: '45vh',
      modal: true,
      closable: true,
      data: { type },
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
