import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ReportsService {
  private http = inject(HttpClient);
  private api: string = environment.api;

generateReports(tipo: string, nombre: string, apellido: string) {
  return this.http.get(`${this.api}/reportes/reportes.php?tipo=${tipo}&nombreUsuario=${nombre}&apellidoUsuario=${apellido}`, {
    responseType: 'blob'
  });
}
}
