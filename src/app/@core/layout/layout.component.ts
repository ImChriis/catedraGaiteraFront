import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { AuthService } from '../services/auth.service';
import { ConfigurationService } from '../services/configuration.service';
import { EventsService } from '../services/events.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-layout',
  imports: [
    InputTextModule,
    RouterOutlet,
    CommonModule,    
    RouterLink,
    FormsModule
  ],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss'
})
export class LayoutComponent implements OnInit{
  private authService = inject(AuthService);
  private configService = inject(ConfigurationService);
  private router = inject(Router);
  private eventsService = inject(EventsService);
  isLoggedIn: boolean = false;
  nombre!: string;
  showMobileMenu = false;
  telegram!: string;
  whatsapp!: string;
  instagram!: string;
  facebook!: string;
  youtube!: string;
  tiktok!: string;
  userRole: number | null = null;
  searchTerm: string = '';
  allEvents: any[] = []; // Llénalo con tus eventos (nombre, id, etc)
  filteredEvents: any[] = [];
  idEvento: number | undefined;

  ngOnInit(): void {
    // Suscríbete al estado de inicio de sesión
    this.authService.isLoggedIn$.subscribe((status) => {
      this.isLoggedIn = status;

      // Si el usuario está logueado, obtén el nombre del usuario
      if (this.isLoggedIn) {
        const user = localStorage.getItem('user');
        if (user) {
          const userObj = JSON.parse(user);
          this.nombre = userObj.nombre ? userObj.nombre.split(' ')[0] : '';
          this.userRole = userObj.rol || null; // Obtiene el rol del usuario
          //console.log('Usuario logueado:', this.nombre, 'Rol:', this.userRole);
        }
      } else {
        this.nombre = '';
      }
    });

    this.configService.getConfiguration().subscribe({
      next: (config) => {
        //console.log(config[0])

        this.telegram = config[0].telegram;
        this.whatsapp = config[0].whatsapp;
        this.instagram = config[0].instagram;
        this.facebook = config[0].facebook;
        this.youtube = config[0].youtube;
        this.tiktok = config[0].tiktok;
      }
      , error: (error) => {
        console.error('Error al obtener la configuración:', error);
      }
    });

      this.eventsService.getEvents().subscribe({
    next: (events) => {
      this.allEvents = events;
    },
    error: (error) => {
      console.error('Error al obtener los eventos:', error);
    }
  });
  }

  navigateToLogin(): void {
    this.router.navigateByUrl('/login').then(() => {
      window.location.reload();
    })

  }
  
  logOut(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.authService.updateLoginStatus(false); // Actualiza el estado de inicio de sesión
    this.router.navigateByUrl('/login', { replaceUrl: true }); // Redirige al login y limpia el historial
  }

  onSearchChange() {
    const term = this.searchTerm.toLowerCase();
    if (!term) {
      this.filteredEvents = [];
      return;
    }
    this.filteredEvents = this.allEvents.filter(event =>
      event.nombre.toLowerCase().includes(term)
    );
  }

  onInputBlur() {
      this.filteredEvents = [];
  }

  selectEvent(event: any) {
    this.searchTerm = event.nombre;
    this.filteredEvents = [];
    // Opcional: navega al evento o realiza otra acción
    // this.router.navigate(['/evento', event.idEvento]);
  }

  navigateToEvent(idEvento: number): void {
    console.log('idEvento', idEvento);
    this.router.navigate(['home/event/', idEvento]);
  }
}
