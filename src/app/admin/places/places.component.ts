import { AsyncPipe, CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DialogService, DynamicDialogModule, DynamicDialogRef } from 'primeng/dynamicdialog';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { PlacesService } from '../../@core/services/places.service';
import { MessageService } from 'primeng/api';
import { map, Observable, Subscription } from 'rxjs';
import { CreatePlaceComponent } from './components/create-place/create-place.component';
import { UpdatePlaceComponent } from './components/update-place/update-place.component';
import { NavigationStart, Router } from '@angular/router';

export interface Place {
  idLugar: number;
  nombre: string;
  direccion: string;
  sillas: number
  status: string;
}

export enum PlaceStatus {
  activo = 'Activo',
  inactivo = 'Inactivo',
}


@Component({
  selector: 'app-places',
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
  templateUrl: './places.component.html',
  styleUrl: './places.component.scss'
})
export class PlacesComponent implements OnInit {
  private placesService = inject(PlacesService);
  private messageService = inject(MessageService);
  private dialogService = inject(DialogService);
  private routerSubscription!: Subscription;
  private router = inject(Router);
  places$!: Observable<Place[]>
  isModalOpen = false;
  ref: DynamicDialogRef | undefined;
  placeStatus = PlaceStatus;

  status = [
    {
      status: PlaceStatus.activo,
      severity: 'success',
    },
    {
      status: PlaceStatus.inactivo,
      severity: 'danger',
    }
  ]

  ngOnInit(){
    this.places$ = this.placesService.getPlaces().pipe(
      map(places => places.slice().sort((a, b) => a.idLugar - b.idLugar))
    )

    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        console.log('Navegación detectada, cerrando el modal...');
        this.ref?.close(); // Cerrar el modal si está abierto
        this.isModalOpen = false; // Cerrar el modal al cambiar de página
      }
    });
  }

  deletePlace(place: Place) {
  const id = place.idLugar;
  this.placesService.deletePlaces(id).subscribe(() => {
    this.places$ = this.placesService.getPlaces().pipe(
      map(places => places.slice().sort((a, b) => a.idLugar - b.idLugar))
    );
    this.messageService.add({ severity: 'success', summary: 'Lugar eliminado', detail: 'Lugar eliminado con éxito' });
  });
}

showCreatePlace(){
   this.isModalOpen = true;
    this.ref = this.dialogService.open(CreatePlaceComponent, {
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

  showUpdatePlace(place: Place) {
    console.log(place);
    this.isModalOpen = true;
    this.ref = this.dialogService.open(UpdatePlaceComponent, {
      width: '55vw',
      height: '65vh',
      modal: true,
      closable: true,
      data: { place },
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
