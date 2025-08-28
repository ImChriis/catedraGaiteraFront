import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-confirm',
  imports: [
    ButtonModule
  ],
  templateUrl: './confirm.component.html',
  styleUrl: './confirm.component.scss'
})
export class ConfirmComponent {
  private router = inject(Router);
  private dialogRef = inject(DynamicDialogRef);
  ref: DynamicDialogRef | undefined;
  

  goToHome(){
    this.router.navigateByUrl('/home');
    this.dialogRef.close();
  }
}
