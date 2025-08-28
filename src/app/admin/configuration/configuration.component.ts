import { Component, inject, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ConfigurationService } from '../../@core/services/configuration.service';
import { MessageService } from 'primeng/api';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

export interface Configuration {
  idConfiguracion: string;
  descripciones: string;
  direccion: string;
  telefono1: string;
  telefono2: string;
  email: string;
  telegram: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  youtube: string;
  tiktok: string;
  porcentajeIva: number;
  porcentajeIgtf: number;
  nroDocumento: number;
  impuestoSedemat: number;
  tasa: number;
}

export interface ConfigurationForm {
  descripciones: FormControl<string>;
  direccion: FormControl<string>;
  telefono1: FormControl<string>;
  telefono2: FormControl<string>;
  email: FormControl<string>;
  telegram: FormControl<string>;
  whatsapp: FormControl<string>;
  instagram: FormControl<string>;
  facebook: FormControl<string>;
  youtube: FormControl<string>;
  tiktok: FormControl<string>;
  porcentajeIva: FormControl<number | null>;
  porcentajeIgtf: FormControl<number | null>;
  nroDocumento: FormControl<number | null>;
  impuestoSedemat: FormControl<number | null>;
  tasa: FormControl<number | null>;
}

@Component({
  selector: 'app-configuration',
  imports: [
    InputTextModule,
    TextareaModule,
    ButtonModule,
    ReactiveFormsModule
  ],
  templateUrl: './configuration.component.html',
  styleUrl: './configuration.component.scss'
})
export class ConfigurationComponent implements OnInit{
  private configurationService = inject(ConfigurationService);
  private messageService = inject(MessageService);
  private fb = inject(FormBuilder);
  idConfiguracion!: number;

  formUpdateConfiguration: FormGroup<ConfigurationForm> = this.fb.group({
    descripciones: new FormControl('', { nonNullable: true }),
    direccion: new FormControl('', { nonNullable: true }),
    telefono1: new FormControl('', { nonNullable: true }),
    telefono2: new FormControl('', { nonNullable: true }),
    email: new FormControl('', { nonNullable: true }),
    telegram: new FormControl('', { nonNullable: true }),
    whatsapp: new FormControl('', { nonNullable: true }),
    instagram: new FormControl('', { nonNullable: true }),
    facebook: new FormControl('', { nonNullable: true }),
    youtube: new FormControl('', { nonNullable: true }),
    tiktok: new FormControl('', { nonNullable: true }),
    porcentajeIva: new FormControl<number | null>(null, { nonNullable: true }),
    porcentajeIgtf: new FormControl<number | null>(null, { nonNullable: true }),
    nroDocumento: new FormControl<number | null>(null,  { nonNullable: true }),
    impuestoSedemat: new FormControl<number | null>(null,  { nonNullable: true }),
    tasa: new FormControl<number | null>(null,  { nonNullable: true })
  })

  ngOnInit(): void {
    this.configurationService.getConfiguration().subscribe({
      next: (configuration) => {
        console.log("config", configuration[0])
        this.idConfiguracion = configuration[0].idConfiguracion;
        this.formUpdateConfiguration.patchValue(configuration[0]);
      },
      error: (error) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar la configuración' });
      }
    })
  }

  onlyNumberInput(event: any) {
  const value = event.target.value;
  // Permite solo números y punto decimal
  event.target.value = value.replace(/[^0-9.,]/g, '');
}

  onSubmit() {
    if (this.formUpdateConfiguration.valid) {
      const body = this.formUpdateConfiguration.value;
      console.log(body)
      this.configurationService.updateConfiguration(this.idConfiguracion, body).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Configuración actualizada correctamente' });
          //window.location.reload();
        },
        error: (error) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar la configuración' });
        }
      });
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Por favor, complete todos los campos requeridos' });
    }
  }
}
