import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';

export interface Place {
  idLugar: number;
  nombre: string;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class PlacesService {
  private api: string = environment.api;
  private http = inject(HttpClient);

  getPlaces() {
    return this.http.get<any[]>(`${this.api}/lugares/lugares.php`).pipe(
      map((places: any[]) => {
        console.log('Places fetched:', places);
        return places.map((place: any) => ({
          ...place,
          // Aquí puedes agregar más transformaciones si es necesario
        }));
      })
    );
  }

  createPlaces(body: Partial<Place>){
    return this.http.post<any>(`${this.api}/lugares/lugares.php`, body)
  }

  updatePlaces(idLugar: number, body: Partial<Place>) {
    return this.http.put<any>(`${this.api}/lugares/lugares.php?idLugar=${idLugar}`, body);
  }

  deletePlaces(idLugar: number) {
    return this.http.delete<any>(`${this.api}/lugares/lugares.php?idLugar=${idLugar}`);
  }
}
