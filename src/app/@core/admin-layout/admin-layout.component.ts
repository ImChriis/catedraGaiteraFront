import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ConfigurationService } from '../services/configuration.service';

@Component({
  selector: 'app-admin-layout',
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink
  ],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss'
})
export class AdminLayoutComponent implements OnInit{
  private authService = inject(AuthService);
  private router = inject(Router);
  private configService = inject(ConfigurationService)
  isLoggedIn: boolean = false;
  nombre!: string;
  showMobileMenu = false;
  telegram!: string;
  whatsapp!: string;
  instagram!: string;
  facebook!: string;
  youtube!: string;
  tiktok!: string;

  ngOnInit(): void {
    // Suscríbete al estado de inicio de sesión
    this.authService.isLoggedIn$.subscribe((status) => {
      this.isLoggedIn = status;

      // Si el usuario está logueado, obtén el nombre del usuario
      if (this.isLoggedIn) {
        const user = localStorage.getItem('user');
        if (user) {
          const userObj = JSON.parse(user);
          this.nombre = userObj.nombre;
        }
      } else {
        this.nombre = '';
      }
    });

    this.configService.getConfiguration().subscribe({
      next: (config) => {
        console.log(config[0])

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
  }

  logOut(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.authService.updateLoginStatus(false); // Actualiza el estado de inicio de sesión
    this.router.navigateByUrl('/login', { replaceUrl: true }); // Redirige al login y limpia el historial
  }
}
