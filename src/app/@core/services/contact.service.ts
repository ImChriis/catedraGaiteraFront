import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private api: string = environment.api;
  private http = inject(HttpClient);

  sendEmail(body: any) {
    return this.http.post(`${this.api}/contacto/contacto.php`, body);
  }
}
