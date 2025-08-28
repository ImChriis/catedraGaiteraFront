import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { EventsService } from '../../../../@core/services/events.service';
import { MessageService } from 'primeng/api';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { ButtonModule } from 'primeng/button';

export interface EventType {
  idTipo: number;
  descripcion: string;
  estado: string;
}

export interface EventTypeForm {
  descripcion: FormControl<string>;
  estado: FormControl<string>;
}

@Component({
  selector: 'app-create-type',
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule
  ],
  templateUrl: './create-type.component.html',
  styleUrl: './create-type.component.scss'
})
export class CreateTypeComponent {
  private eventsService = inject(EventsService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private dialogRef = inject(DynamicDialogRef);
  ref: DynamicDialogRef | undefined;

  formCreateType: FormGroup<EventTypeForm> = this.fb.group({
    descripcion: new FormControl<string>('', { nonNullable: true }),
    estado: new FormControl<string>('Activo', { nonNullable: true }) // Estado por defecto
  })

  onSubmit(){
    if (this.formCreateType.valid) {
      this.eventsService.createEventType(this.formCreateType.value).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Tipo de evento creado con éxito' });
          this.dialogRef.close();
          window.location.reload();
        },
        error: (error) => {
          console.error('Error al crear el tipo de evento:', error);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear el tipo de evento' });
        }
      });
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Por favor, complete todos los campos requeridos' });
    }
  }
}
