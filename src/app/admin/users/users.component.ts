import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../@core/services/auth.service';
import { map, Observable } from 'rxjs';
import { TableModule } from 'primeng/table';
import { AsyncPipe, CommonModule } from '@angular/common';
import { InputText } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { BadgeModule } from 'primeng/badge';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DialogService, DynamicDialogModule, DynamicDialogRef } from 'primeng/dynamicdialog';
import { ReportsComponent } from './components/reports/reports.component';

export interface User{
  idUsuario: number;
  nombre: string;
  apellido: string;
  identificacion: string;
  correo: string;
  telefono: string;
  direccion: string;
  rol: number;
  estado: string;
}

export enum userStatus{
  activo = 'Activo',
  inactivo = 'Inactivo',
}

@Component({
  selector: 'app-users',
  imports: [
    TableModule,
    CommonModule,
    InputText,
    ButtonModule,
    DialogModule,
    BadgeModule,
    ReactiveFormsModule,
    FormsModule,
    DynamicDialogModule,
    AsyncPipe
  ],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss'
})
export class UsersComponent implements OnInit{
  private authService = inject(AuthService);
  private dialogService = inject(DialogService);
  users$!: Observable<User[]>;
  userStatus = userStatus; // Enum para el estado del usuario
  isModalOpen = false;
  ref: DynamicDialogRef | undefined;

  status = [
    {
      status: userStatus.activo,
      severity: 'success',
    },
    {
      status: userStatus.inactivo,
      severity: 'danger',
    }
  ]

  ngOnInit(): void {
    this.users$ = this.authService.getUsers().pipe(
      map(users => users.slice().sort((a: { idUsuario: number; }, b: { idUsuario: number; }) => a.idUsuario - b.idUsuario)) // Ordena por idUsuario de mayor a menor
    );
  }

  openReportsModal() {
    this.isModalOpen = true;
    this.ref = this.dialogService.open(ReportsComponent, {
      header: '¿Como te gustaria tu reporte?',
      width: '35vw',
      modal: true,
      closable: true,
      breakpoints: {
        '960px': '75vw',
        '640px': '90vw'
      },
      styleClass: 'custom-dialog'
    });

    this.ref.onClose.subscribe(() => {
      this.isModalOpen = false;
    });
  }
}
