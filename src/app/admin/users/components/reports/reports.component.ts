import { Component, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { ReportsService } from '../../../../@core/services/reports.service';
import { MessageService } from 'primeng/api';
import { NavigationStart, Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-reports',
  imports: [
    ButtonModule
  ],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss'
})
export class ReportsComponent {
  private reportService = inject(ReportsService);
  private messageService = inject(MessageService);
  private router = inject(Router);
  private ref = inject(DynamicDialogRef); // Inyectar la referencia del modal
  
  isModalOpen: boolean = false; // Controla la visibilidad del modal
  private routerSubscription!: Subscription; // Para almacenar la suscripción al evento del router

  ngOnInit(): void {
    // Escuchar eventos de navegación
    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        console.log('Navegación detectada, cerrando el modal...');
        this.ref?.close(); // Cerrar el modal si está abierto
        this.isModalOpen = false; // Cerrar el modal al cambiar de página
      }
    });
  }
  

generateReport(tipo: string) {
  // Obtener el objeto 'user' del localStorage
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Extraer el nombre y apellido del objeto 'user'
  const nombre = user.nombre || 'Desconocido';
  const apellido = user.apellido || 'Desconocido';

  this.reportService.generateReports(tipo, nombre, apellido).subscribe({
    next: (blob) => {
      const fileType = tipo === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      const fileExtension = tipo === 'pdf' ? 'pdf' : 'xlsx';
      const fileName = `reporte.${fileExtension}`;

      const url = window.URL.createObjectURL(new Blob([blob], { type: fileType }));
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    },
    error: (error) => {
      console.error('Error fetching reports:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudo descargar el reporte.'
      });
    }
  });
}
}
