import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of } from 'rxjs';

export interface Event {
  idEvento: number;
  nombre: string;
  descripcion: string;
  fecha: string;
  hora: string;
  lugar: string;
  tipo: string
  imagen: File;
  estatus: string;
  costo: number;
  impuesto: number;
}

export interface EventType {
  idTipoEvento: number;
  descripcion: string;
}

@Injectable({
  providedIn: 'root'
})
export class EventsService {
  private api: string = environment.api
  private http = inject(HttpClient);

  // getEvents(){
  //   return this.http.get(`${this.api}/eventos/eventos.php`).pipe(
  //     map((events: any) => {
  //       return events.map((event: any) => ({
  //         ...event,
  //       }))
  //     })
  //   )
  // }

  getEvents() {
    return this.http.get(`${this.api}/eventos/eventos.php`).pipe(
        map((events: any) => {
            //console.log('Respuesta de la API:', events);
            if (!events || !Array.isArray(events)) {
                return [];
            }
            return events.map((event: any) => ({
                ...event,
            }));
        }),
        catchError((error) => {
            console.error('Error al obtener eventos:', error);
            return of([]); // Retorna un array vacío en caso de error
        })
    );
}

  getEventsById(idEvento: number){
    return this.http.get(`${this.api}/eventos/eventos.php?idEvento=${idEvento}`);
  }

  createEvent(body: FormData) {
    return this.http.post(`${this.api}/eventos/eventos.php`, body);
  }

  updateEvent(idEvento: number, body: FormData) {
    return this.http.post(`${this.api}/eventos/eventos.php?idEvento=${idEvento}`, body);
  }

  updateEventJson(idEvento: number, body: any) {
    return this.http.patch(`${this.api}/eventos/eventos.php?idEvento=${idEvento}`, body);
  }

  deleteEvent(idEvento: number) {
    return this.http.delete(`${this.api}/eventos/eventos.php?idEvento=${idEvento}`);
  }

  getZonesById(idEvento: number){
    return this.http.get(`${this.api}/zonas/zonas.php?idEvento=${idEvento}`);
  }

  getEventsTypes(){
    return this.http.get(`${this.api}/eventos/tipos.php`).pipe(
      map((types: any) => {
        //console.log('Tipos de eventos obtenidos:', types);
        return types.map((type: any) => ({
          ...type,
        }));
      }),
      catchError((error) => {
        console.error('Error al obtener tipos de eventos:', error);
        return of([]); // Retorna un array vacío en caso de error
      })
    );
  }

  createEventType(body: Partial<EventType>) {
    return this.http.post(`${this.api}/eventos/tipos.php`, body)
  }

  updateEventType(idTipo: number, body: Partial<EventType>) {
    return this.http.put(`${this.api}/eventos/tipos.php?idTipoEvento=${idTipo}`, body);
  }

  deleteEventType(idTipo: number) {
    return this.http.delete(`${this.api}/eventos/tipos.php?idTipoEvento=${idTipo}`);
  }
}
