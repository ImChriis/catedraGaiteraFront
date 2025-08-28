import { Component, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { Sits, Zone } from '../sits/sits.component';
import { ActivatedRoute, Router } from '@angular/router';
import { EventsService } from '../../@core/services/events.service';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ConfigurationService } from '../../@core/services/configuration.service';

@Component({
  selector: 'app-invoice',
  imports: [
    ButtonModule,
    ReactiveFormsModule,
    CommonModule,
    DecimalPipe
  ],
  templateUrl: './invoice.component.html',
  styleUrl: './invoice.component.scss'
})
export class InvoiceComponent {
  private route = inject(ActivatedRoute);
  private eventsService = inject(EventsService);
  private router = inject(Router)
  private fb = inject(FormBuilder)
  private configService = inject(ConfigurationService);
  sits: Sits[] | undefined;
  selectedSits: Sits | undefined;
  zones: Zone[] | undefined;
  selectedZone: Zone | undefined;
  idEvento: number | undefined;
  nombre: string | undefined;
  lugar: string | undefined;
  fecha: string | undefined;
  mes: string | undefined;
  dia: string | undefined;
  hora: string | undefined;
  precio!: number;
  descripcion: string | undefined;
  imagen: string | undefined;
  formattedTime: string | undefined;
  dayOfWeek: string | undefined; 
  events: Event[] = [];
  id!: number;
  selected: any[] = [];
  amount!: number;
  zone!: string;
  eventPrice!: number;
  price!: number;
  total!: number;
  iva!: number;
  year!: string;
  tasaDolar!: number;
  impuestoSedemat!: number;
  totalEvento!: number;
  totalBaseEvento!: number;
  totalDolar!: number;
  impuesto!: number;
  
  userData= this.fb.group({
    nombre: [''],
    apellido: [''],
    identificacion: [''],
    correo: [''],
    telefono: [''],
    direccion: [''],
    idUsuario: [''],
  });

  ngOnInit(){
    this.idEvento = Number(this.route.snapshot.paramMap.get('id'));

    // Recuperar el objeto user del localStorage
    const user = localStorage.getItem('user');
    if (user) {
      const userObj = JSON.parse(user);

      // Rellenar los campos del formulario con la información del usuario
      this.userData.patchValue({
        nombre: userObj.nombre || '',
        apellido: userObj.apellido || '',
        correo: userObj.correo || '',
        identificacion: userObj.identificacion || '',
        telefono: userObj.telefono || '',
        direccion: userObj.direccion || '',
        idUsuario: userObj.idUsuario || '',
      });
    }
    
    this.selected = history.state.selected || [];
    console.log('Datos recibidos:', this.selected);

    this.totalBaseEvento = this.selected[0].totalBase;
    this.totalEvento = this.selected[0].precio;
    this.totalDolar = this.selected[0].totalDolar;
    this.impuesto = this.selected[0].impuesto; // Asegúrate de que el impuesto esté definido en tu configuración
 
    this.eventsService.getEventsById(this.idEvento).subscribe({
      next: (event: any) => {
        console.log("Single event received: ", event);

        this.events = [event.id]; 
        this.nombre = event.nombre; 
        this.lugar = event.lugar; 
        this.fecha = event.fecha; 
        this.descripcion = event.descripcion; 
        this.hora = event.hora; 
        this.imagen = event.imagen;
        this.id = event.idEvento;
        this.precio = event.costo;

        console.log('Total calculado:', this.calculateTotal());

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
        this.zones = zones;
      },
      error: (error) => {
        console.error("Error fetching sits: ", error);
      }
    });

    this.configService.getConfiguration().subscribe({
      next: (config: any) => {
        console.log("Configuration received: ", config);
        this.iva = config[0].porcentajeIva || 0; // Asegúrate de que el IVA esté definido en tu configuración
        this.tasaDolar = config[0].tasa;
        this.impuestoSedemat = config[0].impuestoSedemat; // Asegúrate de que el impuesto esté definido en tu configuración
        //console.log('IVA obtenido:', this.iva);
        console.log('Tasa de dólar obtenida:', this.tasaDolar);
        console.log('Impuesto Sedemat obtenido:', this.impuestoSedemat);

        // Llama a calculateEventInvoice después de inicializar impuestoSedemat
        
      },
      error: (error) => {
        console.error("Error fetching configuration:", error);
      }
    })
  }

  calculateTotal(): number {
  // Suma el precio de todos los items seleccionados
  return this.selected.reduce((acc, item) => acc + (item.precio || 0), 0);
  }

calculateInvoiceSummary() {
  if (!this.selected || !this.iva) return null;
  // Suma cantidades y precios de todos los items seleccionados
  const cantidad = this.selected.reduce((acc, item) => acc + (item.cantidad || 0), 0);
  const subtotal = this.selected.reduce((acc, item) => acc + (item.precio || 0), 0);

  const baseImponible = subtotal;
  const impuesto = this.iva / 100;
  const impuestoBaseImponible = baseImponible * impuesto;
  const productosExentos = 0;
  const exentos = 0;
  const descuento = 0;
  const igtf = 0;
  const porcentajeIgtf = 0;
  const subtotalGeneral = baseImponible + impuestoBaseImponible;
  const totalGeneral = subtotalGeneral;
  const porcentajeIVA = this.iva;
  
  // console.log('Resumen de la factura:', {
  //   cantidad: Number(cantidad.toFixed(2)),
  //   baseImponible: Number(baseImponible.toFixed(2)),
  //   impuestoBaseImponible: Number(impuestoBaseImponible.toFixed(2)),
  //   productosExentos: Number(productosExentos.toFixed(2)),
  //   exentos: Number(exentos.toFixed(2)),
  //   descuento: Number(descuento.toFixed(2)),
  //   subtotal: Number(subtotal.toFixed(2)),
  //   impuesto: Number(impuestoBaseImponible.toFixed(2)),
  //   totalGeneral: Number(totalGeneral.toFixed(2)),
  //   igtf: Number(igtf.toFixed(2)),
  //   porcentajeIgtf: Number(porcentajeIgtf.toFixed(2)),
  //   subtotalGeneral: Number(subtotalGeneral.toFixed(2)),
  //   porcentajeIVA
  // })


  return {
    cantidad: Number(cantidad.toFixed(2)),
    baseImponible,
    impuestoBaseImponible,
    productosExentos: Number(productosExentos.toFixed(2)),
    exentos: Number(exentos.toFixed(2)),
    descuento: Number(descuento.toFixed(2)),
    subtotal: Number(subtotal.toFixed(2)),
    impuesto: Number(impuesto.toFixed(2)),
    totalGeneral,
    igtf: Number(igtf.toFixed(2)),
    porcentajeIgtf: Number(porcentajeIgtf.toFixed(2)),
    subtotalGeneral,
    porcentajeIVA,
  };


}


  goBack(id: number){
    this.router.navigate(['home/event/', id, 'sits'], {});
  }

proceedToPayment() {
  const userInfo = this.userData.value;
  const paymentData = {
    ...userInfo,
    seleccion: this.selected, // <-- array completo
    total: this.calculateTotal(),
    resumenFactura: this.calculateInvoiceSummary(),
    evento: {
      id: this.idEvento,
      nombre: this.nombre,
      lugar: this.lugar,
      fecha: this.fecha,
      hora: this.hora,
      descripcion: this.descripcion
    },
    facturaEvento: {
      total: this.totalEvento,
      totalBase: this.totalBaseEvento,
      totalDolar: this.totalDolar,
      impuestoSedemat: this.impuestoSedemat,
      tasaDolar: parseFloat(this.tasaDolar.toString()),
      impuesto: this.impuesto
    }
  };

  this.router.navigate(['home/event', this.idEvento, 'sits', 'invoice', 'payment'], {
    state: { paymentData }
  });
}

  onSubmit(){
    this.proceedToPayment();
  }
}