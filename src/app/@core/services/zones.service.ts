import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { catchError, map } from 'rxjs';

export interface Zone{
  idZona: number;
  descripcion: string;
  sillas: number;
  precio: number;
  idEvento: number;
  idLugar: number;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class ZonesService {
  private api: string = environment.api
  private http = inject(HttpClient)

  getZones(){
    return this.http.get(`${this.api}/zonas/zonas.php`).pipe(
      map((zones: any) => {
        console.log('Respuesta de la API:', zones);
        if (!zones || !Array.isArray(zones)) {
          return [];
        }
        return zones.map((zone: any) => ({
          ...zone,
        }));
      }),
      catchError((error) => {
        console.error('Error al obtener zonas:', error);
        return []; // Retorna un array vacío en caso de error
      })
    )
  }

  createZone(body: Partial<Zone>) {
    return this.http.post(`${this.api}/zonas/zonas.php`, body);
  }

  updateZone(id: number, body: Partial<Zone>) {
    return this.http.put(`${this.api}/zonas/zonas.php?idZona=${id}`, body);
  }

  deleteZone(id: number){
    return this.http.delete(`${this.api}/zonas/zonas.php?idZona=${id}`);
  }

  getzoneByPlaceId(id: number) {
    return this.http.get(`${this.api}/zonas/zonas.php?idLugar=${id}`).pipe(
      map((zones: any) => {
        console.log('Respuesta de la API:', zones);
        if (!zones || !Array.isArray(zones)) {
          return [];
        }
        return zones.map((zone: any) => ({
          ...zone,
        }));
      }),
      catchError((error) => {
        console.error('Error al obtener zonas por lugar:', error);
        return []; // Retorna un array vacío en caso de error
      })
    );
  }
}
