import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VideosService {
  private api: string = environment.api;
  private http = inject(HttpClient);

  getVideos(){
    return this.http.get(`${this.api}/videos/videos.php`).pipe(
      map((videos: any) => {
        //console.log('Respuesta de la API de videos:', videos);
        if (!videos || !Array.isArray(videos)) {
          return [];
        }
        return videos.map((video: any) => ({
          ...video,
        }));
      }),
      catchError((error) => {
        console.error('Error al obtener videos:', error);
        return of([]);
      })
    )
  }
}
