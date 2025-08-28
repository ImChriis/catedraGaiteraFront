import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { EventsService } from '../../../../@core/services/events.service';
import { PlacesService } from '../../../../@core/services/places.service';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { MessageService } from 'primeng/api';
import { ZonesService } from '../../../../@core/services/zones.service';

export interface ZoneForm{
  descripcion: FormControl<string>;
  sillas: FormControl<number | null>;
  precio: FormControl<number | null>;
  idEvento: FormControl<number>;
  idLugar: FormControl<number>;
}

export interface Place {
  idLugar: number;
  nombre: string;
  status: string;
  sillas: number;
}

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
  selector: 'app-create-zone',
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    SelectModule,
    FormsModule
  ],
  templateUrl: './create-zone.component.html',
  styleUrl: './create-zone.component.scss'
})
export class CreateZoneComponent implements OnInit{
  private eventsService = inject(EventsService);
  private placesService = inject(PlacesService);
  private messageService = inject(MessageService);
  private zonesService = inject(ZonesService); // Assuming you have a service for zones
  private dialogRef = inject(DynamicDialogRef);
  private fb = inject(FormBuilder)
  place!: Place[];
  selectedPlace!: Place;
  event!: Event[];
  selectedEvent!: Event;
  ref: DynamicDialogRef | undefined;
  sits!: number;

  zoneForm: FormGroup<ZoneForm> = this.fb.group({
    descripcion: new FormControl('', { nonNullable: true }),
    sillas: new FormControl<number | null>(null, { nonNullable: true }),
    precio:new FormControl<number | null>(null, { nonNullable: true, validators: [
      Validators.required,
      Validators.min(0), // Valor mínimo permitido
      Validators.max(99999.99) // Asegúrate de que este valor sea mayor a 999.99
    ] }),
    idEvento: new FormControl(0, { nonNullable: true }),
    idLugar: new FormControl(0, { nonNullable: true }),
  });

  ngOnInit(): void {
      this.placesService.getPlaces().subscribe({
      next: (places: Place[]) => {
        // Filtra solo los lugares con status "Activo"
        this.place = places.filter(place => place.status === 'Activo');
        console.log('Lugares obtenidos:', this.place);
      },
      error: (error) => {
        console.error('Error al obtener lugares:', error);
      }
    });

      this.eventsService.getEvents().subscribe((data: Event[]) => {
      // Filtra solo los eventos con estatus "Activo"
      this.event = data.filter(event => event.estatus === 'Activo');
    });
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
    if (this.zoneForm.valid) {
      const zoneData = {
        ...this.zoneForm.value,
        sillas: this.zoneForm.value.sillas ?? undefined, // Ensure sillas is either a number or undefined
        precio: this.zoneForm.value.precio ?? undefined, // Ensure precio is either a number or undefined
      };
  
      // Convertir idEvento e idLugar a enteros
      zoneData.idEvento = parseInt(zoneData.idEvento?.toString() || '0', 10);
      zoneData.idLugar = parseInt(zoneData.idLugar?.toString() || '0', 10);
  
      console.log('Datos de la zona:', zoneData);
      this.zonesService.createZone(zoneData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Zona creada correctamente' });
          this.dialogRef.close();
          window.location.reload(); // Recargar la página para reflejar los cambios
        },
        error: (error) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: error.error.message || 'Error al crear la zona' });
        }
      });
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Por favor, completa todos los campos requeridos' });
    }
  }
}
