import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { BehaviorSubject, map, tap } from 'rxjs';

export interface user {
  nombre: string;
  apellido: string;
  identificacion: string,
  correo: string;
  clave: string;
  telefono: string;
  direccion: string;
  rol: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private api: string = environment.api;
  private isLoggedInSubject = new BehaviorSubject<boolean>(!!localStorage.getItem('token'));
  isLoggedIn$ = this.isLoggedInSubject.asObservable();

  login(body: Partial<user>){
    return this.http.post(`${this.api}/auth/user.php`, body).pipe(
      tap((user: any) => {
        localStorage.setItem('token', user.token);
        localStorage.setItem('user', JSON.stringify(user.usuario));
      })
    )
  }

  register(body: Partial<user>){
    return this.http.post(`${this.api}/auth/user.php`, body);
  }

  updateLoginStatus(isLoggedIn: boolean): void {
    this.isLoggedInSubject.next(isLoggedIn);
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token'); // Verifica si hay un token en el almacenamiento local
  }

  recoverPassword(body: any) {
    return this.http.post(`${this.api}/auth/user.php`, body);
  }

  updatePassword(body: any) {
    return this.http.post(`${this.api}/auth/user.php`, body);
  }

  activateUser(body: any) {
    return this.http.post(`${this.api}/auth/user.php`, body);
  }

  activeUser(body: any){
    return this.http.post(`${this.api}/auth/user.php`, body);
  }

  getUsers(){
    return this.http.get(`${this.api}/auth/user.php`).pipe(
      map((users: any) => {
        console.log('Usuarios obtenidos:', users);
        return users.map((user: any) => ({
          ...user,
          // Aquí puedes agregar más transformaciones si es necesario
        }));
      })
    )
  }

  getUserById(id: number) {
    return this.http.get(`${this.api}/auth/user.php?accion=obtenerUsuarioPorId&idUsuario=${id}`).pipe(
      map((user: any) => {
        console.log('Usuario obtenido:', user);
        return user;
      }));
  }

  updateUser(id: number, body: any) {
    return this.http.post(`${this.api}/auth/user.php?idUsuario=${id}`, body).pipe(
      tap((response: any) => {
        console.log('Usuario actualizado:', response);
        // Actualiza el usuario en el almacenamiento local si es necesario
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        localStorage.setItem('user', JSON.stringify({ ...user, ...body }));
      })
    );
  }

  getUsersByMonth(){
    return this.http.get<any[]>(`${this.api}/facturacion/estadisticas.php?accion=obtenerCantidadUsuariosPorMeses`).pipe(
      map((users: any[]) => {
        console.log('Payments by month fetched:', users);
        return users.map((user: any) => ({
          ...user,
          // Aquí puedes agregar más transformaciones si es necesario
        }));
      }),
    );
  }
  
  getUsersToday(){
    return this.http.get<any[]>(`${this.api}/facturacion/estadisticas.php?accion=verificarUsuarioRegistradoHoy`).pipe(
      tap((users: any[]) => {
        console.log('Payments by month fetched:', users);
      }),
    );
  }
}
