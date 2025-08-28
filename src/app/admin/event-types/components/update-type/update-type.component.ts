import { Component, inject, OnInit } from '@angular/core';
import { Form, FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { EventsService } from '../../../../@core/services/events.service';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { MessageService } from 'primeng/api';
import { DropdownModule } from 'primeng/dropdown';
import { BadgeModule } from 'primeng/badge';

export interface EventType {
  idTipoEvento: number;
  descripcion: string;
}

export interface EventTypeForm {
  descripcion: FormControl<string>;
  estado: FormControl<string>;
}

export enum EventTypeStatus {
  activo = 'Activo',
  inactivo = 'Inactivo',
}

@Component({
  selector: 'app-update-type',
  imports: [
    ReactiveFormsModule,
    InputText,
    ButtonModule,
    DropdownModule,
    BadgeModule
  ],
  templateUrl: './update-type.component.html',
  styleUrl: './update-type.component.scss'
})
export class UpdateTypeComponent implements OnInit{
  private eventService = inject(EventsService);
  private fb = inject(FormBuilder);
  private dialogConfig = inject(DynamicDialogConfig);
  private dialogRef = inject(DynamicDialogRef);
  private messageService = inject(MessageService);
  type: EventType = this.dialogConfig.data.type;
  ref: DynamicDialogRef | undefined;
  eventTypeStatus = EventTypeStatus;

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

  formUpdateType: FormGroup<EventTypeForm> = this.fb.group({
    descripcion: new FormControl<string>(this.type.descripcion, { nonNullable: true }),
    estado: new FormControl<string>('Activo', { nonNullable: true }) 
  })

  ngOnInit(): void {
    this.formUpdateType.patchValue(this.type);
  }

  onSubmit() {
    if (this.formUpdateType.valid) {
      this.eventService.updateEventType(this.type.idTipoEvento, this.formUpdateType.value).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Tipo de evento actualizado con éxito' });
          this.dialogRef.close();
          window.location.reload();
        },
        error: (error) => {
          console.error('Error al actualizar el tipo de evento:', error);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el tipo de evento' });
        }
      });
    } else {
      console.warn('Formulario inválido');
      this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Por favor, complete todos los campos requeridos' });
    }
  }
}
