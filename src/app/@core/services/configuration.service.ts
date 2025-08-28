import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

export interface Configuration {
  idConfiguracion: string;
  descripciones: string;
  direccion: string;
  telefono1: string;
  telefono2: string;
  email: string;
  telegram: string;
  whatsapp: string;
  porcentajeIva: number;
  porcentajeIgtf: number;
  nroDocumento: number;
}

@Injectable({
  providedIn: 'root'
})
export class ConfigurationService {
  private api: string = environment.api;
  private http = inject(HttpClient);

  getConfiguration() {
    return this.http.get(`${this.api}/configuracion/configuracion.php`).pipe(
      tap((config: any) => {
        //console.log('Configuración obtenida:', config);
      })
    )
  }

  updateConfiguration(idConfiguracion: number, body: any) {
    return this.http.put(`${this.api}/configuracion/configuracion.php?idConfiguracion=${idConfiguracion}`, body)
  }
}
