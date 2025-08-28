import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Badge } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { EditorModule } from 'primeng/editor';
import { FileUploadModule } from 'primeng/fileupload';
import { InputText } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { environment } from '../../../../../environments/environment.development';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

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
  destacado: string;
}


@Component({
  selector: 'app-view-event',
  imports: [    
    DatePipe
  ],
  templateUrl: './view-event.component.html',
  styleUrl: './view-event.component.scss'
})
export class ViewEventComponent implements OnInit{
  private dialogConfig = inject(DynamicDialogConfig);
  private sanitizer = inject(DomSanitizer);
  event: Event = this.dialogConfig.data.event;
  apiImg: string = environment.apiImg; // URL base para las imágenes

  // Variables para cada propiedad del evento
  idEvento!: number;
  nombre!: string;
  descripcion!: SafeHtml;
  fecha!: string;
  hora!: string;
  destacado!: string;
  estatus!: string;
  idLugar!: string;
  imagen!: string;
  lugar!: string;
  tipo!: string;
  precio!: number

  ngOnInit() {
    // Asignar valores del evento a las variables
    this.idEvento = this.event.idEvento;
    this.nombre = this.event.nombre;
    this.descripcion = this.sanitizer.bypassSecurityTrustHtml(this.event.descripcion); // Sanitizar el HTML
    this.fecha = this.event.fecha;
    this.hora = this.event.hora;
    this.destacado = this.event.destacado;
    this.estatus = this.event.estatus;
    this.idLugar = this.event.lugar;
    this.imagen = this.event.imagen;
    this.lugar = this.event.lugar;
    this.tipo = this.event.tipo;

    console.log('Evento a actualizar:', this.event);
    console.log('Nombre del evento:', this.nombre);
    console.log('Fecha del evento:', this.fecha);
    console.log("descripcion", this.descripcion)
  }
  
  formatTime(time: string): string {
    if (!time) return '';
  
    // Divide la hora en partes (HH:mm:ss)
    const [hours, minutes, seconds] = time.split(':').map(Number);
  
    // Determina AM o PM
    const ampm = hours >= 12 ? 'PM' : 'AM';
  
    // Convierte a formato de 12 horas
    const formattedHours = hours % 12 || 12; // La hora 0 debe ser 12
  
    // Formatea los minutos con dos dígitos
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
  
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  }
}
