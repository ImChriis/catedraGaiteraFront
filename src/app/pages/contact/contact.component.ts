import { Component, inject, OnInit } from '@angular/core';
import { ConfigurationService } from '../../@core/services/configuration.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TextareaModule } from 'primeng/textarea';
import { ButtonModule } from 'primeng/button';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContactService } from '../../@core/services/contact.service';
import { MessageService } from 'primeng/api';

export interface Contact{
  name: string;
  email: string;
  message: string;
}

export interface ContactForm {
  name: FormControl<string>;
  email: FormControl<string>;
  message: FormControl<string>;
}

@Component({
  selector: 'app-contact',
  imports: [
    CommonModule,
    TextareaModule,
    ButtonModule,
    ReactiveFormsModule
  ],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss'
})
export class ContactComponent implements OnInit{
  private configService = inject(ConfigurationService);
  private contactService = inject(ContactService);
  private mesasgeService = inject(MessageService);
  private router = inject(Router);
  private fb = inject(FormBuilder)
  
  phone1!: string;
  phone2!: string;
  address!: string;
  email!: string;
  telegram!: string;
  whatsapp!: string;
  instagram!: string;
  facebook!: string;

  contactForm: FormGroup<ContactForm> = this.fb.group({
    name: new FormControl('', { nonNullable: true }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.email] }),
    message: new FormControl('', { nonNullable: true })
  });

  ngOnInit(): void {
    this.configService.getConfiguration().subscribe({
      next: (config) => {
        this.phone1 = config[0].telefono1;
        this.phone2 = config[0].telefono2;
        this.address = config[0].direccion;
        this.email = config[0].email;
        this.telegram = config[0].telegram;
        this.whatsapp = config[0].whatsapp;
        this.instagram = config[0].instagram;
        this.facebook = config[0].facebook;
      },
      error: (error) => {
        console.error('Error al obtener la configuración:', error);
      }
    })
  }

 
onSubmit() {
  if (this.contactForm.invalid) {
    if (this.contactForm.controls.email.errors?.['email']) {
      this.mesasgeService.add({ severity: 'error', summary: 'Error', detail: 'Ingrese un correo electrónico válido.' });
    } else {
      this.mesasgeService.add({ severity: 'error', summary: 'Error', detail: 'Por favor complete todos los campos.' });
    }
    return;
  }

  const contactData: Contact = {
    name: this.contactForm.value.name || '',
    email: this.contactForm.value.email || '',
    message: this.contactForm.value.message || ''
  };

  this.contactService.sendEmail(contactData).subscribe({
    next: (response) => {
      console.log('Correo enviado exitosamente:', response);
      this.mesasgeService.add({severity: 'success', summary: 'Éxito', detail: 'Correo enviado exitosamente'});
      this.contactForm.reset();
    },
    error: (error) => {
      console.error('Error al enviar el correo:', error);
      this.mesasgeService.add({severity: 'error', summary: 'Error', detail: 'No se pudo enviar el correo'});
    }
  });
}
}
