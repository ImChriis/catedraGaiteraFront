import { Component, inject } from '@angular/core';
import { InputTextModule } from 'primeng/inputtext';
import { AuthService } from '../../services/auth.service';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { tap } from 'rxjs';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { CommonModule } from '@angular/common';

export interface login {
  correo: string;
  clave: string;
  accion: string;
}

export interface loginForm {
  correo: FormControl<string>;
  clave: FormControl<string>;
  accion: FormControl<string>;
}

@Component({
  selector: 'app-login',
  imports: [
    InputTextModule,
    ReactiveFormsModule,
    CommonModule,
    RouterLink
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private messageService = inject(MessageService);

  loginForm: FormGroup<loginForm> = this.fb.group({
    correo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    clave: new FormControl('', { nonNullable: true, validators: [
      Validators.required,
      Validators.minLength(6),
      Validators.maxLength(16),
    ] }),
    accion: new FormControl('login', { nonNullable: true })
  });

  getErrorMessage(field: string): string {
    const control = this.loginForm.get(field);
    if (!control || !control.errors) {
      return ''; // Si el control no existe o no tiene errores, retorna una cadena vacía
    }
  
    if (control.errors['required']) {
      return 'El campo es requerido';
    }
    if (control.errors['minlength'] || control.errors['maxlength']) {
      return 'Debe colocar un mínimo de 6 caracteres y un máximo de 16';
    }
    if (control.errors['email']) {
      return 'El correo es inválido';
    }
  
    return ''; // Retorna una cadena vacía si no hay errores específicos
  }

  isValidField(field: string): boolean {
    const control = this.loginForm.get(field);
    return control ? control.touched && control.invalid : false;
  }

  showPassword() {
    const passwordField = document.querySelector('#password') as HTMLInputElement;
    const eyeIcon = document.querySelector('.btn-Pass i') as HTMLElement;
    if (passwordField) {
      if (passwordField.type === 'password') {
        passwordField.type = 'text';
        eyeIcon.classList.remove('pi-eye-slash');
        eyeIcon.classList.add('pi-eye');
      } else {
        passwordField.type = 'password';
        eyeIcon.classList.remove('pi-eye');
        eyeIcon.classList.add('pi-eye-slash');
      }
    }
  }

  goToRegister() {
    this.router.navigateByUrl('/register');
  }

  onSubmit() {
    this.authService.login(this.loginForm.value).pipe(
      tap((response: any) => {
        console.log(response);
        if (response.mensaje === 'Usuario no encontrado') {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: response.mensaje });
          return;
        }else if(response.mensaje === 'El usuario no está autorizado para iniciar sesión. Verifica tu cuenta.') {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: response.mensaje });
          this.router.navigateByUrl('/activate-user'); // Redirige al componente de activación
          return;
        } else if(response.mensaje === 'Contraseña incorrecta') {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: response.mensaje });
          return;
        } else {
          // Actualiza el estado de inicio de sesión
          this.authService.updateLoginStatus(true);
  
          // Accede al rol desde response.usuario.rol
          const userRole = response.usuario.rol;
  
          // Redirige según el rol del usuario
          if (userRole === 1) {
            console.log('Redirigiendo a homeAdmin...');
            this.router.navigateByUrl('/admin/dashboard');
          } else if (userRole === 2) {
            console.log('Redirigiendo a home...');
            this.router.navigateByUrl('/home');
          }
  
          this.messageService.add({ severity: 'success', summary: 'Success', detail: response.mensaje });
        }
        
      })
    ).subscribe();
  }
}
