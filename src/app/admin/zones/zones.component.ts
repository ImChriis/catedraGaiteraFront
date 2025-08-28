import { AsyncPipe, CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DialogService, DynamicDialogConfig, DynamicDialogModule, DynamicDialogRef } from 'primeng/dynamicdialog';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { map, Observable, Subscription } from 'rxjs';
import { ZonesService } from '../../@core/services/zones.service';
import { PlacesService } from '../../@core/services/places.service';
import { EventsService } from '../../@core/services/events.service';
import { MessageService } from 'primeng/api';
import { CreateZoneComponent } from './components/create-zone/create-zone.component';
import { UpdateZoneComponent } from './components/update-zone/update-zone.component';
import { NavigationStart, Router } from '@angular/router';

export interface Zone{
  idZona: number;
  descripcion: string;
  sillas: number;
  precio: number;
  idEvento: number;
  idLugar: number;
}

export enum ZoneStatus {
  activo = 'Activo',
  inactivo = 'Inactivo',
}

@Component({
  selector: 'app-zones',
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
  templateUrl: './zones.component.html',
  styleUrl: './zones.component.scss'
})
export class ZonesComponent implements OnInit{
  private zonesService = inject(ZonesService);
  private placeService = inject(PlacesService);
  private eventService = inject(EventsService);
  private dialogService = inject(DialogService);
  private messageService = inject(MessageService);
  private routerSubscription!: Subscription;
  private router = inject(Router);
  ref: DynamicDialogRef | undefined;
  isModalOpen = false;
  zones$!: Observable<Zone[]>;
  events: any[] = [];
  places: any[] = [];
  zoneStatus = ZoneStatus;

  ngOnInit(): void {
    this.zones$ = this.zonesService.getZones();

    // Carga todos los eventos
    this.eventService.getEvents().subscribe(events => {
      this.events = events;
    });

    // Carga todos los lugares
    this.placeService.getPlaces().subscribe(places => {
      this.places = places;
    });

    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        console.log('Navegación detectada, cerrando el modal...');
        this.ref?.close(); // Cerrar el modal si está abierto
        this.isModalOpen = false; // Cerrar el modal al cambiar de página
      }
    });
  }

  getEventName(idEvento: number): string {
    return this.events.find(e => e.idEvento === idEvento)?.nombre || idEvento;
  }

  getPlaceName(idLugar: number): string {
    return this.places.find(p => p.idLugar === idLugar)?.nombre || idLugar;
  }

  deleteZone(zone: Zone) {
  const id = zone.idZona;
  this.zonesService.deleteZone(id).subscribe(() => {
    this.zones$ = this.zonesService.getZones().pipe(
      // Si quieres ordenar por idZona descendente:
      map(zones => zones.slice().sort((a, b) => b.idZona - a.idZona))
    );
    this.messageService.add({ severity: 'success', summary: 'Zona eliminada', detail: 'Zona eliminada con éxito' });
  });
}

  showCreateZone(){
    this.isModalOpen = true;
    this.ref = this.dialogService.open(CreateZoneComponent, {
      width: '50vw',
      height: '65vh',
      modal: true,
      closable: true,
      breakpoints: {
        '960px': '75vw',
        '640px': '90vw'
      },
      styleClass: 'custom-dialog',
    })
    this.ref.onClose.subscribe(() => {
      this.isModalOpen = false;
    });
  }

   showUpdateZone(zone: Zone) {
    this.isModalOpen = true;
    this.ref = this.dialogService.open(UpdateZoneComponent, {
      width: '50vw',
      height: '65vh',
      modal: true,
      closable: true,
      data: { zone },
      breakpoints: {
        '960px': '75vw',
        '640px': '90vw'
      },
      styleClass: 'custom-dialog',
    })
    this.ref.onClose.subscribe(() => {
      this.isModalOpen = false;
    });
  }
}
