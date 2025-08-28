import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { PlacesService } from '../../../../@core/services/places.service';
import { MessageService } from 'primeng/api';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';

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
  sillas: FormControl<number | null>;
  status: FormControl<string>;
}

@Component({
  selector: 'app-create-place',
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule
  ],
  templateUrl: './create-place.component.html',
  styleUrl: './create-place.component.scss'
})
export class CreatePlaceComponent {
  private placeService = inject(PlacesService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private dialogRef = inject(DynamicDialogRef);
  ref: DynamicDialogRef | undefined;

  formCreatePlace: FormGroup<PlaceForm> = this.fb.group({
    nombre: new FormControl<string>('', { nonNullable: true }),
    status: new FormControl<string>('Activo', { nonNullable: true }),
    direccion: new FormControl<string>('', { nonNullable: true }),
    sillas: new FormControl<number | null>(null, { nonNullable: true })
  })
  
  onSubmit(){
    if (this.formCreatePlace.valid) {
      this.placeService.createPlaces(this.formCreatePlace.value).subscribe({
        next: (response) => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Lugar creado exitosamente' });
          this.dialogRef.close();
          window.location.reload();
        },
        error: (error) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear el lugar' });
        }
      });
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Por favor, completa todos los campos requeridos.' });
    }
  }
}
