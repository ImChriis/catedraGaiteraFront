import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { AuthService } from '../../../../services/auth.service';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';

export interface codeForm{
  codigo: FormControl<number | null>;
  nuevaClave: FormControl<string>;
  accion: FormControl<string>;
  contrasena: FormControl<string>;
  confirmarContrasena: FormControl<string>;
  correo: FormControl<string>;
}

@Component({
  selector: 'app-code',
  imports: [
    InputTextModule,
    ButtonModule,
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './code.component.html',
  styleUrl: './code.component.scss'
})
export class CodeComponent implements OnInit{
  private authService = inject(AuthService)
  private fb = inject(FormBuilder);
  private dialogConfig = inject(DynamicDialogConfig);
  private messageService = inject(MessageService);
  private router = inject(Router);
  ref: DynamicDialogRef | undefined;
  correo: any = this.dialogConfig.data.correo; // Obtiene el correo del diálogo

     // Validador personalizado para verificar que las contraseñas coincidan
     private passwordsMatchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
      const clave = group.get('contrasena')?.value;
      const confirmarClave = group.get('confirmarContrasena')?.value;
      return clave === confirmarClave ? null : { passwordsMismatch: true };
    };

  codeForm: FormGroup<codeForm> = this.fb.group({
    codigo: new FormControl<number | null>(null, { nonNullable: true }),
    contrasena: new FormControl('', { nonNullable: true, validators: [Validators.required,
      Validators.minLength(6),
      Validators.maxLength(16),
      Validators.pattern(/^(?=.*[!@#$%^&*(),.?":{}|<>]).+$/)] }),
    confirmarContrasena: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    nuevaClave: new FormControl('', { nonNullable: true }),
    accion: new FormControl('actualizarClave', { nonNullable: true }),
    correo: new FormControl(this.correo, { nonNullable: true, validators: [Validators.required, Validators.email] })
  },
  { validators: this.passwordsMatchValidator } // Agrega el validador de coincidencia de contraseñas
);

  ngOnInit(): void {
    // Inicializa el formulario con el correo proporcionado
    console.log('Correo recibido:', this.correo);
  }



  getErrorMessage(field: string): string {
    const control = this.codeForm.get(field);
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
    if (control.errors['pattern']) {
      return `El campo ${field} debe incluir al menos un carácter especial.`;
    }

    return 'Error desconocido en el campo.'; // Mensaje genérico para errores no manejados
  }

  isValidField(field: string): boolean {
    const control = this.codeForm.get(field);
    return control ? control.invalid && (control.touched || control.dirty) : false;
  }


  onSubmit() {
    const contrasena = this.codeForm.get('contrasena')?.value;
    const confirmarContrasena = this.codeForm.get('confirmarContrasena')?.value;
  
    if (contrasena !== confirmarContrasena) {
      alert('Las contraseñas no coinciden');
      return;
    }
  
    // Combina las contraseñas en el campo nuevaClave
    this.codeForm.patchValue({ nuevaClave: contrasena });
  
    // Filtra los campos que se deben enviar
    const payload = {
      accion: this.codeForm.get('accion')?.value,
      codigo: this.codeForm.get('codigo')?.value,
      nuevaClave: this.codeForm.get('nuevaClave')?.value,
      correo: this.correo
    };
  
    console.log('Formulario enviado:', payload);
  
    if (this.codeForm.valid) {
      this.authService.updatePassword(payload).subscribe({
        next: (response) => {
          console.log('Clave actualizada exitosamente', response);
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Clave actualizada exitosamente' });
          this.ref?.close(); // Cierra el diálogo si se actualiza correctamente
          this.router.navigateByUrl('/login');
        },
        error: (error) => {
          console.error('Error al actualizar la clave', error);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: error.error.mensaje || 'Error al actualizar la clave' });
        }
      });
    } 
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
    const passwordField = document.querySelector('#confirmPassword') as HTMLInputElement;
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
}
