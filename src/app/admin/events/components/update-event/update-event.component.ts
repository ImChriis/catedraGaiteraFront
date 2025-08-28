import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { FileUploadModule } from 'primeng/fileupload';
import { InputText } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { EventsService } from '../../../../@core/services/events.service';
import { PlacesService } from '../../../../@core/services/places.service';
import { MessageService } from 'primeng/api';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { environment } from '../../../../../environments/environment.development';
import { DropdownModule } from 'primeng/dropdown';
import { Badge } from 'primeng/badge';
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
  destacado: FormControl<string>;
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

export enum EventStatus {
  activo = 'Activo',
  inactivo = 'Inactivo',
}

export enum destacarStatus{
  si = 'Si',
  no = 'No',
}

@Component({
  selector: 'app-update-event',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    InputText,
    TextareaModule,
    SelectModule,
    FormsModule,
    CommonModule,
    FileUploadModule,
    DropdownModule,
    Badge,
    EditorModule
  ],
  templateUrl: './update-event.component.html',
  styleUrl: './update-event.component.scss'
})
export class UpdateEventComponent {
  private eventsService = inject(EventsService);
  private placesService = inject(PlacesService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private dialogConfig = inject(DynamicDialogConfig);
  private dialogRef = inject(DynamicDialogRef);
  apiImg = environment.apiImg;
  place!: Place[];
  selectedPlace!: Place;
  eventTypes!: EventType[];
  selectedEventType!: EventType;
  selectedFile: File | null = null;
  ref: DynamicDialogRef | undefined;
  event: Event = this.dialogConfig.data.event;
  eventStatus = EventStatus;
  destacarStatus = destacarStatus;

  statusDestacado = [
    {
      status: destacarStatus.si,
      severity: 'success',
    },
    {
      status: destacarStatus.no,
      severity: 'danger',
    }
  ]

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

  formUpdateEvent: FormGroup<EventForm> = this.fb.group({
  nombre: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  descripcion: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  fecha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  hora: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  lugar: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  tipo: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  imagen: new FormControl(null as File | null, { nonNullable: true, }),
  estatus: new FormControl('Activo', { nonNullable: true, validators: [Validators.required] }),
  destacado: new FormControl('No', { nonNullable: true, validators: [Validators.required] })
});


  ngOnInit(){
    this.eventsService.getEventsTypes().subscribe({
      next: (types: EventType[]) => {
        this.eventTypes = types;
        console.log('Tipos de eventos obtenidos:', this.eventTypes);
      },
      error: (error) => {
        console.error('Error al obtener tipos de eventos:', error);
      }
    })

    this.placesService.getPlaces().subscribe({
      next: (places: Place[]) => {
        this.place = places;
        console.log('Lugares obtenidos:', this.place);
      },
      error: (error) => {
        console.error('Error al obtener lugares:', error);
      }
    });

    this.formUpdateEvent.patchValue(this.event);
    console.log('Evento a actualizar:', this.event);
  }
  
onFileSelect(event: any) {
  const file = event.target.files && event.target.files.length > 0 ? event.target.files[0] : null;
  this.formUpdateEvent.get('imagen')?.setValue(file);
}

onSubmit() {
  if (this.formUpdateEvent.invalid) return;
  const formValue = this.formUpdateEvent.value;

  if (formValue.imagen instanceof File) {
    const formData = new FormData();
    formData.append('idEvento', this.event.idEvento.toString());
    formData.append('_method', 'PUT'); // <-- Aquí agregas el método

    Object.entries(formValue).forEach(([key, value]) => {
      if (key === 'imagen' && value instanceof File) {
        formData.append('imagen', value);
      } else if (typeof value === 'number') {
        formData.append(key, (value as string | number).toString());
      } else if (typeof value === 'string') {
        formData.append(key, value);
      }
    });

    this.eventsService.updateEvent(this.event.idEvento, formData).subscribe({
      next: (response: any) => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Evento actualizado exitosamente.' });
        this.formUpdateEvent.reset();
        this.dialogRef.close();
        window.location.reload();
      },
      error: (error) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al crear el evento.' });
        console.error('Error al crear el evento:', error);
      }
    });
  } else {
    // Si no hay archivo, usa JSON
    const jsonBody = {
      ...formValue,
      imagen: this.event.imagen,
      idEvento: this.event.idEvento
    };
    this.eventsService.updateEventJson(this.event.idEvento, jsonBody).subscribe({
      next: (response: any) => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Evento actualizado exitosamente.' });
        this.formUpdateEvent.reset();
        this.dialogRef.close();
        window.location.reload();
      },
      error: (error: any) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al crear el evento.' });
        console.error('Error al crear el evento:', error);
      }
    });
  }
}
}
