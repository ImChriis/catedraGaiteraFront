import { Component, inject, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TabsModule } from 'primeng/tabs';
import { TabViewModule } from 'primeng/tabview';
import { EventsService } from '../../@core/services/events.service';
import { catchError, map, Observable, of, Subscription, tap } from 'rxjs';
import { AsyncPipe, CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment.development';
import { CarouselModule } from 'primeng/carousel';
import { FormsModule } from '@angular/forms';
import { VideosService } from '../../@core/services/videos.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

export interface Event {
  idEvento: number;
  nombre: string;
  descripcion: string;
  fecha: string;
  hora: string;
  lugar: string;
  tipo: string
  imagen: string;
  estatus: string;
  costo: number;
  impuesto: number;
  destacado: string;
}

export interface Video {
  idVideo: number;
  titulo: string;
  link: string;
  status: string;
}

@Component({
  selector: 'app-home',
  imports: [
    ButtonModule,
    TabsModule,
    TabViewModule,
    AsyncPipe,
    CommonModule,
    DatePipe,
    CarouselModule,
    FormsModule
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  private eventsService = inject(EventsService);
  private router = inject(Router)
  private subscription: Subscription = new Subscription(); // Para manejar la suscripción
  private videosService = inject(VideosService);
  private sanitizer = inject(DomSanitizer);
  events$: Observable<Event[]> | undefined;
  featuredEvents$!: Observable<Event[]>; // Observable para eventos destacados
  featuredEvents: any[] = []; // Variable local para almacenar los eventos destacados
  apiImg: string = environment.apiImg
  isLoggedIn: boolean = true;
  hora!: string;
  currentSlideIndex = 0; // Índice del slide actual
  slideInterval: any; // Referencia al intervalo
  videos$: Observable<Video[]> | undefined;
  sanitizedVideos$: Observable<{ titulo: string; link: SafeResourceUrl }[]> | undefined; // Observable para URLs seguras

  ngOnInit(){
    this.isLoggedIn = !!localStorage.getItem('token');

    

   this.events$ = this.eventsService.getEvents().pipe(
    map(events => {
      return events
        .filter((event: Event) => event.estatus === 'Activo') // Solo eventos activos
        .slice()
        .sort((a: Event, b: Event) => b.idEvento - a.idEvento); // Ordenar eventos
    })
  );

  this.videos$ = this.videosService.getVideos().pipe(
      map(videos => {
        return videos
          .filter((video: Video) => video.status === 'Activo') // Solo videos activos
          .slice()
          .sort((a: Video, b: Video) => b.idVideo - a.idVideo)   // Ordenar videos
      })
  )

  this.sanitizedVideos$ = this.videos$.pipe(
    map(videos => videos.map(video => ({
      titulo: video.titulo,
      link: this.sanitizer.bypassSecurityTrustResourceUrl(this.convertToEmbedUrl(video.link)) // Sanitiza el enlace del video
    })))
  )


  this.featuredEvents$ = this.events$.pipe(
    map(events => events.filter(event => event.destacado === 'Si'))
  );
  
        // Suscríbete a featuredEvents$ y almacena los eventos en la variable local
        this.subscription.add(
          this.featuredEvents$.subscribe(events => {
            this.featuredEvents = events || []; // Almacena los eventos en la variable local
            this.currentSlideIndex = 0; // Reinicia el índice al cargar los eventos
          })
        );
    
        // Cambia automáticamente el slide cada 5 segundos
        this.slideInterval = setInterval(() => {
          this.nextSlide();
        }, 5000);;
  }

  convertToEmbedUrl(url: string): string {
    const videoIdMatch = url.match(/(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?v=([^&]+)/) || url.match(/(?:https?:\/\/)?youtu\.be\/([^?]+)/);
    const videoId = videoIdMatch ? videoIdMatch[1] : null;
    return videoId ? `https://www.youtube.com/embed/${videoId}` : url; // Si no se encuentra el ID, devuelve la URL original
  }

  ngOnDestroy(): void {
    // Limpia el intervalo y las suscripciones cuando el componente se destruye
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
    }
    this.subscription.unsubscribe();
  }

  nextSlide(): void {
    if (this.featuredEvents.length > 0) {
      this.currentSlideIndex = (this.currentSlideIndex + 1) % this.featuredEvents.length;
      //console.log('Slide actual:', this.currentSlideIndex);
    }
  }
  
  prevSlide(): void {
    if (this.featuredEvents.length > 0) {
      this.currentSlideIndex =
        (this.currentSlideIndex - 1 + this.featuredEvents.length) % this.featuredEvents.length;
      //console.log('Slide actual:', this.currentSlideIndex);
    }
  }

  formatTime(time: string): string {
    if (!time) return '';
  
    // Divide la hora en partes (HH:mm:ss)
    const [hours, minutes, seconds] = time.split(':').map(Number);
  
    // Determina AM o PM
    const ampm = hours >= 12 ? 'PM' : 'AM';
  
    // Convierte a formato de 12 horas
    const formattedHours = hours % 12 || 12; // La hora 0 debe ser 12
  
    // Formatea los minutos con dos dígitos
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
  
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  }

  navigateToEvent(idEvento: number): void {
    console.log('idEvento', idEvento);
    this.router.navigate(['home/event/', idEvento]);
  }
}
