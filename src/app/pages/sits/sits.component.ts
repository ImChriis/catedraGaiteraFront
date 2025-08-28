import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { EventsService } from '../../@core/services/events.service';
import { MessageService } from 'primeng/api';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ConfigurationService } from '../../@core/services/configuration.service';
import { BcvService } from '../../@core/services/bcv.service';

export interface Sits {
  id: number;
  name: string;
  description: string;
  price: number;
}

export interface Zone {
  idZona: number;
  descripcion: string;
  sillas: number;
  idEvento: number;
  idLugar: number;
  precio: number;
}

@Component({
  selector: 'app-sits',
  imports: [
    InputTextModule,
    ButtonModule,
    SelectModule,
    CommonModule,
    FormsModule
  ],
  templateUrl: './sits.component.html',
  styleUrl: './sits.component.scss'
})
export class SitsComponent implements OnInit{
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private eventsService = inject(EventsService);
  private messageService = inject(MessageService);
  private configService = inject(ConfigurationService)
  private sanitizer = inject(DomSanitizer);
  private bcvService = inject(BcvService);
  sits: Sits[] | undefined;
  selectedSits: Sits | undefined;
  zones: Zone[] | undefined;
  selectedZone: Zone | undefined;
  sitsAmount: number = 5; 
  selected: any[] = [];
  idEvento: number | undefined;
  nombre: string | undefined;
  lugar: string | undefined;
  fecha: string | undefined;
  mes: string | undefined;
  dia: string | undefined;
  hora: string | undefined;
  descripcion: string | undefined;
  imagen: string | undefined;
  formattedTime: string | undefined;
  dayOfWeek: string | undefined; 
  events: Event[] = [];
  id!: number;
  year!: string;
  impuestoSedemat!: number; // Variable para el impuesto Sedemat
  tasaDolar!: number
  totalFactura: number = 0;
  totalGeneral!: number;
  bcv!: number;

  pdfUrl!: SafeResourceUrl;
  
  ngOnInit(){
    this.idEvento = Number(this.route.snapshot.paramMap.get('id')); 

    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl('../../../assets/img/teatro.pdf');

    this.eventsService.getEventsById(this.idEvento).subscribe({
      next: (event: any) => {
        //console.log("Single event received: ", event);

        this.events = [event.id]; 
        this.nombre = event.nombre; 
        this.lugar = event.lugar; 
        this.fecha = event.fecha; 
        this.descripcion = event.descripcion; 
        this.hora = event.hora; 
        this.imagen = event.imagen;
        this.id = event.idEvento;

        //console.log("Event ID: ", this.id);
        if (event.fecha) {
          // Combina la fecha y hora en un string ISO
          const dateTimeString = `${event.fecha}T${event.hora || '00:00:00'}`; // Usa '00:00:00' si no hay hora
        
          // Crea el objeto Date
          const eventDateTime = new Date(dateTimeString);
        
          // Ajusta la hora para la zona horaria de Venezuela (UTC-4)
          const offsetVenezuela = -4 * 60; // UTC-4 en minutos
          const localOffset = eventDateTime.getTimezoneOffset(); // Diferencia local en minutos
          const adjustedDate = new Date(eventDateTime.getTime() + (offsetVenezuela - localOffset) * 60 * 1000);
        
          // Extrae el mes, día y día de la semana ajustados
          this.mes = adjustedDate.toLocaleString('es-VE', { month: 'long' }); // Mes en español
          this.dia = adjustedDate.getDate().toString(); // Día del mes
          this.dayOfWeek = adjustedDate.toLocaleString('es-VE', { weekday: 'long' }); // Día de la semana en español
          this.year = adjustedDate.getFullYear().toString(); // Año en formato de texto

          console.log('Fecha ajustada a Venezuela:', adjustedDate);
          console.log('Mes:', this.mes);
          console.log('Día:', this.dia);
          console.log('Día de la semana:', this.dayOfWeek);
        }

        // --- Format Time ---
        if (event.fecha && event.hora) {
          // Combine date and time to create a valid Date object for time formatting
          const dateTimeString = `${event.fecha}T${event.hora}`;
          const eventDateTime = new Date(dateTimeString);

          // Use toLocaleTimeString for desired format
          // 'es-ES' for Spanish locale (might give 24-hour by default)
          // You can also specify 'en-US' for a clear AM/PM
          this.formattedTime = eventDateTime.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true // Ensures AM/PM format
          });
        }
      },
      error: (error) => {
        console.error("Error fetching event:", error);
      }
    });

    this.eventsService.getZonesById(this.idEvento).subscribe({
      next: (zones: any) => {
        console.log("Zones received: ", zones);
    
        // Filtrar zonas con status "Activo"
        this.zones = zones.filter((zone: any) => zone.status === "Activo");
        console.log("Filtered zones (Activo): ", this.zones);
      },
      error: (error) => {
        console.error("Error fetching sits: ", error);
      }
    }); 

    this.configService.getConfiguration().subscribe({
      next: (config: any) => {
        console.log("Configuration received: ", config);
        this.impuestoSedemat = config[0].impuestoSedemat; // Asigna el valor del impuesto Sedemat
        console.log("Impuesto Sedemat: ", this.impuestoSedemat);
        this.tasaDolar = config[0].tasa; // Asigna el valor de la tasa del dólar
        console.log("Tasa del dólar: ", this.tasaDolar);

      },
      error: (error) => {
        console.error("Error fetching configuration:", error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar la configuración.' });
      }
    })

    this.bcvService.getBcv().subscribe({
      next: (response: any) => {
        console.log("BCV data fetched: ", response.monitors?.usd.price);
        this.bcv = response.monitors?.usd.price; // Asigna el valor del BCV
      },
      error: (error) => {
        console.error("Error fetching BCV data:", error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el BCV.' });
      }
    })
  }


   // Método para agregar la selección al array
   agregarSeleccion() {
    if (this.selectedZone && this.sitsAmount > 0) {
      const cantidad = this.sitsAmount; // Toma la cantidad directamente del input
      const precio = this.selectedZone.precio; // Toma el precio de la zona seleccionada
  
      const totalBase = precio * cantidad; // Calcula el total base usando la cantidad
      const impuesto = totalBase * this.impuestoSedemat / 100; // Calcula el impuesto Sedemat
      let total = totalBase + impuesto; // Suma el impuesto al total base
      const tasaDolar = this.tasaDolar; // Asegúrate de que tasaDolar esté inicializada
      const totalDolar = total / tasaDolar; // Calcula el total en dólares
  
      // Redondeo al número siguiente si faltan menos de 0.05
      total = (total % 1 >= 0.95) ? Math.ceil(total) : Number(total.toFixed(2));
  
      const seleccionItem = {
        idZona: this.selectedZone.idZona,
        zona: this.selectedZone.descripcion,
        cantidad: cantidad,
        precio: total, // Total redondeado
        totalBase: Number(totalBase.toFixed(2)), // Redondea a 2 decimales
        impuesto: Number(impuesto.toFixed(2)), // Redondea a 2 decimales
        totalDolar: Number(totalDolar.toFixed(2)), // Redondea a 2 decimales
        tasaDolar: parseFloat(tasaDolar.toString()), // Asegúrate de que tasaDolar sea un número con dos decimales
        total: total // Total del ítem calculado con redondeo condicional
      };

      if (cantidad < 5) {
        // Establecer el precio especial en 15 x this.bcv
        const precioEspecial = 15 * this.bcv;
        console.log('Precio especial aplicado:', precioEspecial);

        seleccionItem.precio = precioEspecial;
        seleccionItem.totalBase = precioEspecial * cantidad; // Recalcular el total base

        // Calcular el impuesto basado en el precio especial
        const impuestoEspecial = (precioEspecial * cantidad * this.impuestoSedemat)/100;
      
        // Actualizar los valores en el objeto seleccionItem
        seleccionItem.impuesto = Number(impuestoEspecial.toFixed(2)); // Actualizar el impuesto
        seleccionItem.total = seleccionItem.totalBase; // Actualizar el total con impuesto
        seleccionItem.totalDolar = 15; // Establecer totalDolar como 15
        seleccionItem.tasaDolar = this.bcv; // Actualizar la tasa de dólar al BCV
      }
  
      this.selected.push(seleccionItem);
  
      // Actualiza el total general
      this.totalGeneral = Number(this.selected.reduce((acc, item) => acc + item.total, 0).toFixed(2));
  
      // console.log('Selección actual:', this.selected);
      // console.log('Resumen de la selección:', seleccionItem);
      // console.log('Total general:', this.totalGeneral);
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Debe seleccionar una zona válida.' });
    }
  }

// Método para limpiar una selección
clearSelection(index: number): void {
  if (index >= 0 && index < this.selected.length) {
    this.selected.splice(index, 1); // Elimina el elemento en el índice especificado

    // Actualiza el total general después de eliminar el ítem
    this.totalGeneral = this.selected.reduce((acc, item) => acc + item.total, 0);

    console.log('Selección actualizada:', this.selected);
    console.log('Total general actualizado:', this.totalGeneral);
  } else {
    console.warn('Índice inválido para limpiar la selección.');
  }
}

goInvoice(id: number) {
  if (this.selected.length === 0) {
    this.messageService.add({
      severity: 'warn',
      summary: 'Advertencia',
      detail: 'Debes seleccionar al menos una zona antes de continuar.'
    });
    return;
  }

  this.router.navigate(['home/event/', id, 'sits', 'invoice'], {
    state: { selected: this.selected }
  });
}
}
