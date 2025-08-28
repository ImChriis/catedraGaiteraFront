import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BcvService {
  private api: string = environment.apiBCV;
  private http = inject(HttpClient);

  getBcv(){
    return this.http.get<any>(this.api).pipe(
      tap((response) =>{
        // console.log('BCV data fetched:', response);
      })
    )
  }
}
