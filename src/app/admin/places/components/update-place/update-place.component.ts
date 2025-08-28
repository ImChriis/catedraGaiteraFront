import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { PlacesService } from '../../../../@core/services/places.service';
import { MessageService } from 'primeng/api';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { BadgeModule } from 'primeng/badge';


export interface Place {
  idLugar: number;
  nombre: string;
  direccion: string;
  sillas: number;
  status: string;
}

export interface PlaceForm {
  nombre: FormControl<string>;
  direccion: FormControl<string>;
  sillas: FormControl<number>;
  status: FormControl<string>;
}

export enum PlaceStatus {
  activo = 'Activo',
  inactivo = 'Inactivo',
}



@Component({
  selector: 'app-update-place',
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    DropdownModule,
    BadgeModule
  ],
  templateUrl: './update-place.component.html',
  styleUrl: './update-place.component.scss'
})
export class UpdatePlaceComponent implements OnInit {
  private placeService = inject(PlacesService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private dialogRef = inject(DynamicDialogRef);
  private dialogConfig = inject(DynamicDialogConfig);
  ref: DynamicDialogRef | undefined;
  placeStatus = PlaceStatus;
  place: Place = this.dialogConfig.data.place;
  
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

  formUpdatePlace: FormGroup<PlaceForm> = this.fb.group({
    nombre: new FormControl<string>('', { nonNullable: true }),
    status: new FormControl<string>('Activo', { nonNullable: true }),
    direccion: new FormControl<string>('', { nonNullable: true }),
    sillas: new FormControl<number>(0, { nonNullable: true })
  })

  ngOnInit(): void {
    this.formUpdatePlace.patchValue(this.place);
  }

  onSubmit() {
    if (this.formUpdatePlace.valid) {
      this.placeService.updatePlaces(this.place.idLugar, this.formUpdatePlace.value).subscribe({
        next: (response) => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Lugar actualizado exitosamente' });
          this.dialogRef.close();
          window.location.reload();
        },
        error: (error) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el lugar' });
        }
      });
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Por favor, completa todos los campos requeridos.' });
    }
  }
}
