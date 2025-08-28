import { Component, inject, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ButtonModule } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { SelectModule } from 'primeng/select';
import { CommonModule } from '@angular/common';
import { catchError, of, tap } from 'rxjs';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { ActivateUserComponent } from './components/activate-user/activate-user.component';

export interface registerForm{
  nombre: FormControl<string>;
  apellido: FormControl<string>;
  tipoIdentificacion: FormControl<string>;
  numeroIdentificacion: FormControl<string>;
  identificacion: FormControl<string>;
  direccion: FormControl<string>;
  telefono: FormControl<string>;
  correo: FormControl<string>;
  clave: FormControl<string>;
  confirmarClave: FormControl<string>;
  accion: FormControl<string>;
  rol: FormControl<number>;
  estado: FormControl<string>;
}

export interface identificationType{
  v: string;
  e: string;
  p: string
}

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    InputText,
    SelectModule,
    CommonModule
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent implements OnInit {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private dialogService = inject(DialogService);
  ref: DynamicDialogRef | undefined;
  isModalOpen = false;


    // Validador personalizado para verificar que las contraseñas coincidan
    private passwordsMatchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
      const clave = group.get('clave')?.value;
      const confirmarClave = group.get('confirmarClave')?.value;
      return clave === confirmarClave ? null : { passwordsMismatch: true };
    };

  registerForm: FormGroup<registerForm> = this.fb.group({
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^(?!\s*$).+/)] }),
    apellido: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^(?!\s*$).+/)] }),
    tipoIdentificacion: new FormControl('V', { nonNullable: true }), // Nuevo control
    numeroIdentificacion: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^[0-9]*$/), Validators.pattern(/^(?!\s*$).+/)] }), // Nuevo control
    identificacion: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^(?!\s*$).+/)] }),
    direccion: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^(?!\s*$).+/)] }),
    telefono: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^(?!\s*$).+/)] }),
    correo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.pattern(/^(?!\s*$).+/)] }),
    clave: new FormControl('', { nonNullable: true, validators: [
      Validators.required,
      Validators.minLength(6),
      Validators.maxLength(16),
      Validators.pattern(/^(?!\s*$).+/),
      Validators.pattern(/^(?=.*[!@#$%^&*(),.?":{}|<>]).+$/) // Al menos una letra mayúscula, una minúscula y un número
    ]}),
    confirmarClave: new FormControl('', { nonNullable: true }),
    accion: new FormControl('register', { nonNullable: true }),
    rol: new FormControl(2, { nonNullable: true }),
    estado: new FormControl('Inactivo', { nonNullable: true })
  },
  { validators: this.passwordsMatchValidator } // Agrega el validador de coincidencia de contraseñas
);

  ngOnInit(){
    this.registerForm.get('tipoIdentificacion')?.valueChanges.subscribe(() => this.updateIdentificacion());
    this.registerForm.get('numeroIdentificacion')?.valueChanges.subscribe(() => this.updateIdentificacion());
  }

  getErrorMessage(field: string): string {
    const control = this.registerForm.get(field);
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
    const control = this.registerForm.get(field);
    return control ? control.invalid && (control.touched || control.dirty) : false;
  }

  updateIdentificacion() {
  const tipo = this.registerForm.get('tipoIdentificacion')?.value;
  const numero = this.registerForm.get('numeroIdentificacion')?.value;
  this.registerForm.patchValue({ identificacion: `${tipo}-${numero}` });
}

  onSubmit() {
    // Combina tipoIdentificacion y numeroIdentificacion en identificacion
    const tipoIdentificacion = this.registerForm.get('tipoIdentificacion')?.value;
    const numeroIdentificacion = this.registerForm.get('numeroIdentificacion')?.value;
    const identificacion = `${tipoIdentificacion}-${numeroIdentificacion}`;
    
    // Actualiza el valor del campo identificacion en el formulario
    this.registerForm.patchValue({ identificacion });
  
    // Crea una copia del formulario y elimina los campos no deseados
    const formData = { ...this.registerForm.value };
    delete formData.tipoIdentificacion;
    delete formData.numeroIdentificacion;
  
    // Llama al servicio de registro
    console.log(formData);
    this.authService.register(formData).pipe(
      tap((response: any) => {
        console.log(response);
        if (response.status === 'error') {
          // Muestra un mensaje detallado del error proporcionado por el backend
          this.messageService.add({ severity: 'error', summary: 'Error', detail: response.mensaje });
          return;
        } else {
          // Muestra un mensaje de éxito
          this.messageService.add({ severity: 'success', summary: 'Success', detail: response.mensaje });
         this.activeUserModal();
        }
      }),
      catchError((error) => {
        console.error('Error en el registro:', error);
  
        // Manejo de errores del servidor o de red
        if (error.error && error.error.mensaje) {
          // Si el backend proporciona un mensaje de error
          this.messageService.add({ severity: 'error', summary: 'Error', detail: error.error.mensaje });
          this.activeUserModal();
        } else {
          // Si no hay un mensaje específico, muestra un mensaje genérico
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Ocurrió un error inesperado. Por favor, inténtelo de nuevo.' });
        }
  
        return of(null); // Retorna un observable vacío para evitar que el flujo se rompa
      })
    ).subscribe();
  }

  activeUserModal(){
    this.isModalOpen = true;
    this.ref = this.dialogService.open(ActivateUserComponent, {
      width: '50%',
      modal: true,
      closable: true,
      data: { correo: this.registerForm.get('correo')?.value || '' },
      breakpoints: {
        '960px': '75vw',
        '640px': '90vw',
      },
      styleClass: 'custom-dialog'
    })
    this.ref.onClose.subscribe(() => {
      this.isModalOpen = false;
    });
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

     showPassword2() {
    const passwordField = document.querySelector('#password2') as HTMLInputElement;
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

  goToLogin(){
    this.router.navigateByUrl('/login');
  }
}
