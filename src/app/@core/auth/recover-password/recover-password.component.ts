import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../services/auth.service';
import { MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { CodeComponent } from './components/code/code.component';
import { InputTextModule } from 'primeng/inputtext';
import { Router } from '@angular/router';

export interface recoverPasswordForm {
  correo: FormControl<string>;
  accion: FormControl<string>;
}

@Component({
  selector: 'app-recover-password',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    CommonModule,
    InputTextModule
  ],
  templateUrl: './recover-password.component.html',
  styleUrl: './recover-password.component.scss'
})
export class RecoverPasswordComponent {
  private authService = inject(AuthService);
  private messageService = inject(MessageService);
  private fb = inject(FormBuilder);
  private dialogService = inject(DialogService);
  private router = inject(Router);
  ref: DynamicDialogRef | undefined;
  isModalOpen = false;

  recoverPasswordForm: FormGroup<recoverPasswordForm> = this.fb.group({
    correo: new FormControl('',{ nonNullable: true, validators: [Validators.required] }),
    accion: new FormControl('enviarCodigo', { nonNullable: true })
  })


  onSubmit() {
    if (this.recoverPasswordForm.invalid) {
      const correoControl = this.recoverPasswordForm.get('correo');
      if (correoControl?.hasError('required')) {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Debe introducir un correo electrónico' });
      }
      return;
    }
  
    this.authService.recoverPassword(this.recoverPasswordForm.value).subscribe({
      next: (response) => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Correo enviado exitosamente' });
        this.showCodeModal(this.recoverPasswordForm.get('correo')?.value || '');
        this.recoverPasswordForm.reset();
      },
      error: (error) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: error.error.mensaje || 'Correo no encontrado' });
      }
    });
  } 

   showCodeModal(correo: string){
     this.isModalOpen = true;
     this.ref = this.dialogService.open(CodeComponent, {
       width: '50%',
       modal: true,
       closable: true,
       data: { correo: correo },
       breakpoints:{
         '960px': '75vw',
         '640px': '90vw',
       },
       styleClass: 'custom-dialog'
     });
 
     this.ref.onClose.subscribe(() => {
       this.isModalOpen = false;
     });
   }

   goToLogin(){
    this.router.navigateByUrl('/login');
  }

  goToRegister() {
    this.router.navigateByUrl('/register');
  }
}
