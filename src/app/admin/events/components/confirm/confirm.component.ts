import { Component, inject, OnInit } from '@angular/core';
import { EventsService } from '../../../../@core/services/events.service';
import { MessageService } from 'primeng/api';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subscription } from 'rxjs';
import { NavigationStart, Router } from '@angular/router';

@Component({
  selector: 'app-confirm',
  imports: [],
  templateUrl: './confirm.component.html',
  styleUrl: './confirm.component.scss'
})
export class ConfirmComponent implements OnInit {
  private eventsService = inject(EventsService);
  private messageService = inject(MessageService);
  private dialogRef = inject(DynamicDialogRef);
  private dialogConfig = inject(DynamicDialogConfig);
  private routerSubscription!: Subscription;
  private router = inject(Router);
  event: any = this.dialogConfig.data.event;
  selectedEvents: any[] = this.dialogConfig.data.selectedEvents;
  id!: number;

  ngOnInit(): void {
    this.id = this.event.idEvento;
    console.log('Evento a eliminar:', this.id);
    console.log('Eventos seleccionados:', this.selectedEvents);

    this.routerSubscription = this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        // Cierra el modal si se navega a otra ruta
        this.dialogRef.close();
      }
    })
  }

deleteEvent(id?: number, event?: any) {
  if (this.selectedEvents && this.selectedEvents.length > 0) {
    // Elimina todos los seleccionados
    const ids = this.selectedEvents.map(e => e.idEvento);
    let deletedCount = 0;

    ids.forEach((deleteId) => {
      this.eventsService.deleteEvent(deleteId).subscribe({
        next: () => {
          deletedCount++;
          if (deletedCount === ids.length) {
            this.messageService.add({
              severity: 'success',
              summary: 'Eventos eliminados',
              detail: 'Se han eliminado correctamente los eventos seleccionados'
            });
            this.dialogRef.close();
            setTimeout(() => {
              window.location.reload();
            }, 1000);
          }
        }
      });
    });
  } else if (event) {
    // Si solo hay un evento pasado como parámetro
    const deleteId = event.idEvento;
    this.eventsService.deleteEvent(deleteId).subscribe(() => {
      this.messageService.add({
        severity: 'success',
        summary: 'Evento eliminado',
        detail: 'Evento eliminado con éxito'
      });
      this.dialogRef.close();
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    });
  } else if (this.id) {
    // Si no hay seleccionados ni event, elimina por id
    this.eventsService.deleteEvent(this.id).subscribe(() => {
      this.messageService.add({
        severity: 'success',
        summary: 'Evento eliminado',
        detail: 'Evento eliminado con éxito'
      });
      this.dialogRef.close();
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    });
  }
}
  closeModal(){
    this.dialogRef.close();
  }
}
