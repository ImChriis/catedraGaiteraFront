import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { EventsService } from '../../../../@core/services/events.service';
import { PlacesService } from '../../../../@core/services/places.service';
import { CommonModule } from '@angular/common';
import { MessageService } from 'primeng/api';
import { FileUploadModule } from 'primeng/fileupload';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { EditorModule } from 'primeng/editor';

export interface Event {
  idEvento: number;
  nombre: string;
  descripcion: string;
  fecha: string;
  hora: string;
  lugar: string;
  tipo: string
  imagen: File;
  estatus: string;
  destacado: string;
}

export interface EventForm {
  nombre: FormControl<string>;
  descripcion: FormControl<string>;
  fecha: FormControl<string>;
  hora: FormControl<string>;
  lugar: FormControl<string>;
  tipo: FormControl<string>;
  imagen: FormControl<File | null>;
  estatus: FormControl<string>;
  destacado: FormControl<string>
}

export interface Place {
  idLugar: number;
  nombre: string;
  status: string;
}

export interface EventType {
  idTipo: number;
  descripcion: string;
}

@Component({
  selector: 'app-create-event',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    InputText,
    TextareaModule,
    SelectModule,
    FormsModule,
    CommonModule,
    FileUploadModule,
    EditorModule
  ],
  templateUrl: './create-event.component.html',
  styleUrl: './create-event.component.scss'
})
export class CreateEventComponent implements OnInit{
  private eventsService = inject(EventsService);
  private placesService = inject(PlacesService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private dialogRef = inject(DynamicDialogRef);
  place!: Place[];
  selectedPlace!: Place;
  eventTypes!: EventType[];
  selectedEventType!: EventType;
  selectedFile: File | null = null;
  ref: DynamicDialogRef | undefined;

formCreateEvent: FormGroup<EventForm> = this.fb.group({
  nombre: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  descripcion: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  fecha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  hora: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  lugar: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  tipo: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  imagen: new FormControl(null as File | null, { nonNullable: true, validators: [Validators.required] }),
  estatus: new FormControl('Activo', { nonNullable: true, validators: [Validators.required] }),
  destacado: new FormControl('No', { nonNullable: true, validators: [Validators.required] })
});

  ngOnInit(){
    this.eventsService.getEventsTypes().subscribe({
      next: (types: EventType[]) => {
        // Filtra solo los tipos de eventos con estado "Activo"
        this.eventTypes = types.filter(type => (type as any).estado === 'Activo');
        console.log('Tipos de eventos obtenidos:', this.eventTypes);
      },
      error: (error) => {
        console.error('Error al obtener tipos de eventos:', error);
      }
    });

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
  }
  
onFileSelect(event: any) {
  const file = event.target.files && event.target.files.length > 0 ? event.target.files[0] : null;
  this.formCreateEvent.get('imagen')?.setValue(file);
}

onSubmit() {
  if (this.formCreateEvent.invalid) {
    console.warn('Formulario inválido:', this.formCreateEvent.errors);
    this.messageService.add({
      severity: 'warn',
      summary: 'Advertencia',
      detail: 'Por favor, completa todos los campos requeridos antes de enviar.'
    });
    return;
  }

  const formValue = this.formCreateEvent.value;
  const formData = new FormData();

  // Itera sobre los valores del formulario y los agrega al FormData
  Object.entries(formValue).forEach(([key, value]) => {
    if (key === 'imagen' && value instanceof File) {
      // Si es un archivo, lo agrega directamente
      formData.append('imagen', value); // Cambia 'imagen' por 'comprobante' si el backend espera ese nombre
      console.log('Archivo seleccionado:', value);
    } else if (typeof value === 'number') {
      // Convierte números a cadenas antes de agregarlos
      console.log(`Valor de ${key} (número):`, value);
    } else if (typeof value === 'string' && value.trim() !== '') {
      // Agrega cadenas directamente si no están vacías
      console.log(`Valor de ${key} (cadena):`, value);
      formData.append(key, value);
    } else if (value instanceof Date) {
      // Convierte fechas a formato ISO antes de agregarlas
      console.log(`Valor de ${key} (fecha):`, value);
      formData.append(key, value.toISOString().split('T')[0]); // Solo la fecha en formato YYYY-MM-DD
    } else if (value !== null && value !== undefined) {
      // Maneja otros tipos de datos
      console.log(`Valor de ${key} (otro tipo):`, value);
      formData.append(key, String(value));
    } else {
      console.warn(`Valor de ${key} es inválido o está vacío:`, value);
    }
  });

  console.log('Datos del formulario enviados:', formData);
  for (let pair of formData.entries()) {
    console.log(`${pair[0]}: ${pair[1]}`);
  }

  // Llama al servicio para enviar el FormData al backend
  this.eventsService.createEvent(formData).subscribe({
    next: (response: any) => {
      console.log('Evento registrado exitosamente:', response);
      this.messageService.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'El evento se ha registrado correctamente.'
      });
      this.formCreateEvent.reset();
      // this.ref?.close();
      // window.location.reload();
    },
    error: (error) => {
      console.error('Error al registrar el evento:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Hubo un problema al registrar el evento. Por favor, inténtalo de nuevo.'
      });
    }
  });
}
}
