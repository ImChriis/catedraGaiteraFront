import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { EventsService } from '../../../../@core/services/events.service';
import { PlacesService } from '../../../../@core/services/places.service';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { MessageService } from 'primeng/api';
import { ZonesService } from '../../../../@core/services/zones.service';
import { DropdownModule } from 'primeng/dropdown';
import { BadgeModule } from 'primeng/badge';

export interface Zone{
  idZona: number;
  descripcion: string;
  sillas: number;
  precio: number;
  idEvento: number;
  idLugar: number;
  status: string;
}

export interface Place {
  idLugar: number;
  nombre: string;
  status: string;
  sillas: number;
}

export interface ZoneForm{
  descripcion: FormControl<string>;
  sillas: FormControl<number>;
  precio: FormControl<number>;
  idEvento: FormControl<number>;
  idLugar: FormControl<number>;
  status: FormControl<string>;
}

export enum ZoneStatus {
  activo = 'Activo',
  inactivo = 'Inactivo',
}


@Component({
  selector: 'app-update-zone',
  imports: [
    InputTextModule,
    ButtonModule,
    SelectModule,
    ReactiveFormsModule,
    FormsModule,
    DropdownModule,
    BadgeModule
  ],
  templateUrl: './update-zone.component.html',
  styleUrl: './update-zone.component.scss'
})
export class UpdateZoneComponent implements OnInit{
  private eventsService = inject(EventsService);
  private placesService = inject(PlacesService);
  private messageService = inject(MessageService);
  private zonesService = inject(ZonesService); // Assuming you have a service for zones
  private dialogConfig = inject(DynamicDialogConfig);
  private dialogRef = inject(DynamicDialogRef);
  private fb = inject(FormBuilder)
  place!: Place[];
  selectedPlace!: Place;
  event!: Event[];
  selectedEvent!: Event;
  ref: DynamicDialogRef | undefined;
  zone: Zone = this.dialogConfig.data.zone; // Assuming you pass the zone data when opening the dialog
  sits!: number;
  zoneStatus = ZoneStatus;

    status = [
      {
        status: ZoneStatus.activo,
        severity: 'success',
      },
      {
        status: ZoneStatus.inactivo,
        severity: 'danger',
      }
    ]

  updateZoneForm: FormGroup<ZoneForm> = this.fb.group({
    descripcion: this.fb.control('', { nonNullable: true }),
    sillas: this.fb.control(0, { nonNullable: true }),
    precio: this.fb.control(0, { nonNullable: true }),
    idEvento: this.fb.control(0, { nonNullable: true }),
    idLugar: this.fb.control(0, { nonNullable: true }),
    status: this.fb.control('Activo', { nonNullable: true }) // Agregar el campo status
  });

  ngOnInit(): void {
    this.placesService.getPlaces().subscribe((data: Place[]) => {
      this.place = data;
    });

    this.eventsService.getEvents().subscribe((data: Event[]) => {
      this.event = data;
    });

 
    this.updateZoneForm.patchValue(this.zone);
    console.log('Zona a actualizar:', this.zone);
  }

  onPlaceChange(event: any): void {
    const selectedIdLugar = event.value; // Obtiene el idLugar seleccionado del p-select
    const selectedPlace = this.place.find(lugar => lugar.idLugar === selectedIdLugar); // Busca el lugar en la lista
  
    if (selectedPlace) {
      this.sits = selectedPlace.sillas; // Asigna el número de sillas al componente
      console.log('Lugar seleccionado:', selectedPlace);
      console.log('Sillas disponibles:', this.sits);
    } else {
      this.sits = 0; // Si no se encuentra el lugar, asigna 0
    }
  }

  onSubmit() {
    if (this.updateZoneForm.valid) {
      const updatedZone: Zone = {
        ...this.zone,
        ...this.updateZoneForm.value
      };

      console.log('Datos de la zona actualizada:', updatedZone);

      this.zonesService.updateZone(this.zone.idZona, updatedZone).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Zona actualizada correctamente' });
          this.dialogRef.close();
          window.location.reload();
        },
        error: (error) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar la zona' });
          console.error('Error al actualizar la zona:', error);

        }
      });
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Por favor, completa todos los campos requeridos' });
    }
  }
}
