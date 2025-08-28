import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../../../services/auth.service';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { catchError, of, tap } from 'rxjs';
import { Router } from '@angular/router';

export interface activateUserForm {
  codigo: FormControl<number | null>;
  accion: FormControl<string>;
  correo: FormControl<string>;
  estado: FormControl<string>;
}

@Component({
  selector: 'app-activate-user',
  imports: [
    InputTextModule,
    ButtonModule,
    ReactiveFormsModule
  ],
  templateUrl: './activate-user.component.html',
  styleUrl: './activate-user.component.scss'
})
export class ActivateUserComponent implements OnInit{
  private authService = inject(AuthService);
  private dialogConfig = inject(DynamicDialogConfig);
  private fb = inject(FormBuilder);
  private mesageService = inject(MessageService);
  private router = inject(Router);
  ref: DynamicDialogRef | undefined;
  correo: any = this.dialogConfig.data.correo; // Obtiene el correo del diálogo

  activateUserForm = this.fb.group({
    codigo: new FormControl(null, { nonNullable: true }),
    accion: new FormControl('verificarCodigo', { nonNullable: true }),
    correo: new FormControl(this.correo, { nonNullable: true }),
    estado: new FormControl('Activo', { nonNullable: true }) // Estado por defecto
  });

  ngOnInit(): void {
    console.log('Correo recibido:', this.correo);
  }

  onSubmit() {
    if (this.activateUserForm.invalid) {
      this.mesageService.add({ severity: 'error', summary: 'Error', detail: 'Debe introducir un código de activación' });
      return;
    }

    this.authService.activateUser(this.activateUserForm.value).pipe(
      tap(response => {
        this.mesageService.add({ severity: 'success', summary: 'Éxito', detail: 'Usuario activado exitosamente' });
        this.activateUserForm.reset();
        this.ref?.close(); // Cierra el diálogo si está abierto
        this.router.navigateByUrl('/login');
      }),
      catchError(error => {
        this.mesageService.add({ severity: 'error', summary: 'Error', detail: error.error.mensaje || 'Error al activar el usuario' });
        return of(null);
      })
    ).subscribe();
  }
}
