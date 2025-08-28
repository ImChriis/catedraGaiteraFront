import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { map, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PaymentsService {
  private api: string = environment.api
  private http = inject(HttpClient)

  getPayments(){
    return this.http.get<any[]>(`${this.api}/facturacion/facturacion.php`).pipe(
    map((payments: any[]) => {
      //console.log('Payments fetched:', payments);
      return payments.map((payment: any) => ({
        ...payment,
        // Aquí puedes agregar más transformaciones si es necesario
      }))
    }),
  )
}

createPayment(payment: any) {
  return this.http.post(`${this.api}/facturacion/facturacion.php`, payment);
}

updatePayment(payment: any) {
  return this.http.post(`${this.api}/facturacion/facturacion.php?accion=actualizarEstado`, payment);
}

deletePayment(id: number) {
  return this.http.delete(`${this.api}/facturacion/facturacion.php?noDocumento=${id}`).pipe(
    tap(() => console.log(`Payment with ID ${id} deleted`))
  );
}

getPaymentById(id: number) {
  return this.http.get<any>(`${this.api}/facturacion/facturacion.php?idCabecera=${id}`).pipe(
    map((payment: any) => {
      console.log('Payment fetched by ID:', payment);
      return {
        ...payment,
        // Aquí puedes agregar más transformaciones si es necesario
      };
    })
  );
}

getPaymentByUserId(id: number) {
  return this.http.get<any>(`${this.api}/facturacion/facturacion.php?idUsuario=${id}`).pipe(
    map((payment: any[]) => {
      console.log('Payment fetched by ID:', payment);
      return payment.map((p: any) => ({
        ...p,
        // Aquí puedes agregar más transformaciones si es necesario
      }));
    })
  )
}

getPaymentsByNoDocumento(noDocumento: number) {
  return this.http.get<any>(`${this.api}/facturacion/facturacion.php?noDocumento=${noDocumento}`).pipe(
    map((payment: any) => {
      console.log('Payment fetched by noDocumento:', payment);
      return {
        ...payment,
        // Aquí puedes agregar más transformaciones si es necesario
      };
    })
  );
}

getDetailsByNoDocumento(noDocumento: number) {
  return this.http.get<any>(`${this.api}/facturacion/detalles.php?noDocumento=${noDocumento}`).pipe(
    map((details: any) => {
      console.log('Payment details fetched by noDocumento:', details);
      return {
        ...details,
        // Aquí puedes agregar más transformaciones si es necesario
      };
    })
  );
}

getPaymentsByMonth(){
  return this.http.get<any[]>(`${this.api}/facturacion/estadisticas.php?accion=obtenerCantidadPagosPorMeses`).pipe(
    map((payments: any[]) => {
      console.log('Payments by month fetched:', payments);
      return payments.map((payment: any) => ({
        ...payment,
        // Aquí puedes agregar más transformaciones si es necesario
      }));
    }),
  );
}

getPaymentsToday(){
  return this.http.get<any[]>(`${this.api}/facturacion/estadisticas.php?accion=verificarPagoRealizadoHoy`).pipe(
    tap((payments: any[]) => {
      console.log('Payments today fetched:', payments);
    })
  )
}

getPaymentsByDetails() {
  return this.http.get<any[]>(`${this.api}/facturacion/detalles.php`).pipe(
    map((details: any[]) => {
      console.log('Payment details fetched:', details);
      return details.map((detail: any) => ({
        ...detail,
        // Aquí puedes agregar más transformaciones si es necesario
      }));
    }),
  );
}

}
