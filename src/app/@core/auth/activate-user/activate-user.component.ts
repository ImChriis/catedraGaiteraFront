import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { AuthService } from '../../services/auth.service';
import { MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { SendCodeComponent } from './components/send-code/send-code.component';

export interface codeForm {
  correo: FormControl<string>;
  accion: FormControl<string>;
}

@Component({
  selector: 'app-activate-user',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    InputTextModule,
    ButtonModule
  ],
  templateUrl: './activate-user.component.html',
  styleUrl: './activate-user.component.scss'
})
export class ActivateUserComponent {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private dialogService = inject(DialogService);
  private router = inject(Router);
  ref: DynamicDialogRef | undefined;
  isModalOpen = false;

  activateUserForm = this.fb.group<codeForm>({
    correo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    accion: new FormControl('reenviarCodigoVerificacion', { nonNullable: true })
  });

  onSubmit(){
    if (this.activateUserForm.invalid) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Debe introducir un correo electrónico' });
      return;
    }

    this.authService.activateUser(this.activateUserForm.value).subscribe({
      next: (response) => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Correo de activación enviado exitosamente' });
        this.sendCodeModal();
      },
      error: (error) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: error.error.mensaje || 'Error al enviar el correo de activación' });
      }
    });
  }

  sendCodeModal() {
    const correo = this.activateUserForm.get('correo')?.value;
    console.log('Valor del campo correo:', correo);
  
    if (!correo) {
      console.error('El campo correo está vacío o no es válido.');
      return;
    }
  
    this.isModalOpen = true;
    this.ref = this.dialogService.open(SendCodeComponent, {
      width: '50%',
      modal: true,
      closable: true,
      data: { correo },
      breakpoints: {
        '960px': '75vw',
        '640px': '90vw',
      },
      styleClass: 'custom-dialog'
    });
  }

  goToLogin(){
    this.router.navigateByUrl('/login');
  }

  goToRegister() {
    this.router.navigateByUrl('/register');
  }
}
