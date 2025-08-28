import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../@core/services/auth.service';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';

export interface User{
  idUsuario: number;
  nombre: string;
  apellido: string;
  identificacion: string;
  direccion: string;
  telefono: string;
  correo: string;
  accion: string;
}

export interface UserForm{
  idUsuario: FormControl<number | null>;
  nombre: FormControl<string>;
  apellido: FormControl<string>;
  identificacion: FormControl<string>;
  direccion: FormControl<string>;
  telefono: FormControl<string>;
  correo: FormControl<string>;
  accion: FormControl<string>;
}

@Component({
  selector: 'app-profile',
  imports: [
    ReactiveFormsModule,
    CommonModule, 
    InputTextModule,
    ButtonModule
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit{
  private authService = inject(AuthService);
  private messageService = inject(MessageService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  idUsuario!: number;

  userForm: FormGroup<UserForm> = this.fb.group({
    idUsuario: new FormControl<number | null>(null, {nonNullable: true}),
    nombre: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    apellido: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    identificacion: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    direccion: new FormControl('' , {nonNullable: true, validators: [Validators.required]}),
    telefono: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    correo: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.email]}),
    accion: new FormControl('editarUsuario', {nonNullable: true }),
  });

  ngOnInit(): void {
    const user = localStorage.getItem('user');
  if (user) {
    const parsedUser = JSON.parse(user);
    this.idUsuario = parsedUser.idUsuario; // Asignar el ID del usuario
    console.log('ID del usuario:', this.idUsuario);

    // Obtener los datos del usuario desde el backend
    this.authService.getUserById(this.idUsuario).subscribe((response: any) => {
      const usuario = response.usuario; // Extraer el objeto 'usuario' de la respuesta
      this.userForm.patchValue({
        nombre: usuario.nombre || '',
        apellido: usuario.apellido || '',
        correo: usuario.correo || '',
        direccion: usuario.direccion || '',
        identificacion: usuario.identificacion || '',
        telefono: usuario.telefono || '',
        idUsuario: parsedUser.idUsuario || '' // Precargar idUsuario
      });
    });
  }
}

  updateIdentificacion() {
    const tipo = this.userForm.get('tipoIdentificacion')?.value;
    const numero = this.userForm.get('numeroIdentificacion')?.value;
    this.userForm.patchValue({ identificacion: `${tipo}-${numero}` });
  }

  getErrorMessage(field: string): string {
    const control = this.userForm.get(field);
    if (!control || !control.errors) {
      return ''; // Si el control no existe o no tiene errores, retorna una cadena vacía
    }
  
    if (control.errors['required']) {
      return `El campo ${field} es obligatorio.`;
    }
    if (control.errors['minlength']) {
      return `El campo ${field} debe tener al menos ${control.errors['minlength'].requiredLength} caracteres.`;
    }
    if (control.errors['maxlength']) {
      return `El campo ${field} no puede exceder los ${control.errors['maxlength'].requiredLength} caracteres.`;
    }
    if (control.errors['email']) {
      return 'El correo electrónico no tiene un formato válido.';
    }
    if (control.errors['pattern']) {
      if (field === 'numeroIdentificacion') {
        return 'Solo se permiten números en la identificación.';
      }
      return `El campo ${field} debe incluir al menos un carácter especial.`;
    }
  
    return 'Error desconocido en el campo.'; // Mensaje genérico para errores no manejados
  }
  
  isValidField(field: string): boolean {
    const control = this.userForm.get(field);
    return control ? control.invalid && (control.touched || control.dirty) : false;
  }

  onSubmit() {
    if (this.userForm.valid) {
      this.authService.updateUser(this.idUsuario, this.userForm.value).subscribe({
        next: (response: any) => {
          console.log(this.userForm.value);
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Perfil actualizado correctamente.'
          });
  
          // Actualizar el localStorage con los datos del formulario
          const updatedUser = {
            ...this.userForm.value, // Tomar los valores del formulario
            idUsuario: this.idUsuario // Asegurar que el idUsuario esté incluido
          };
          localStorage.setItem('user', JSON.stringify(updatedUser));
          console.log('Usuario actualizado en localStorage:', updatedUser);

          this.router.navigate(['/home']); // Redirigir a la página de inicio o a otra página después de la actualización
  
          // Navegar o realizar otras acciones después de la actualización
          console.log('Perfil actualizado:', response);
        },
        error: (error) => {
          console.error('Error al actualizar el perfil:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo actualizar el perfil.'
          });
        }
      });
    } else {
      console.log('Formulario inválido');
    }
  }

    
  logOut(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.authService.updateLoginStatus(false); // Actualiza el estado de inicio de sesión
    this.router.navigateByUrl('/login', { replaceUrl: true }); // Redirige al login y limpia el historial
  }

}
