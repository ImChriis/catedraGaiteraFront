import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ChartModule } from 'primeng/chart';
import { PaymentsService } from '../../@core/services/payments.service';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from '../../@core/services/auth.service';
import { RouterLink } from '@angular/router';

export interface pagosHoy{
  pagosHoy: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [
    ChartModule,
    RouterLink
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit{
  private paymentService = inject(PaymentsService);
  private userService = inject(AuthService);
  private platformId = inject(PLATFORM_ID);
  totalPayments: number = 0;
  totalUser: number = 0;
  monthPayments: any[] = [];
  basicData: any;
  basicOptions: any;
  totalUsers: number = 0;
  monthUsers: any[] = [];
  userChartData: any;
  userChartOptions: any;
  usersToday: number = 0;
  paymentsToday: number = 0;
  totalTickets: number = 0;

  ngOnInit(): void {
    this.paymentService.getPayments().subscribe({
      next: (total) => {
        this.totalPayments = total.length;
        console.log('Total de pagos:', this.totalPayments);
      },
      error: (error) => {
        console.error('Error al obtener el total de pagos:', error);
      }
    });

    this.paymentService.getPaymentsToday().subscribe({
      next: (payments) => {
        // Convertir la respuesta en un array si no lo es
        const paymentsArray = Array.isArray(payments) ? payments : [payments];
    
        // Acceder al primer elemento del array y asignar el valor a la variable
        if (paymentsArray.length > 0) {
          const firstItem = paymentsArray[0];
          this.paymentsToday = firstItem.pagosHoy ? parseInt(firstItem.pagosHoy, 10) : 0; // Convertir a número si es válido
        } else {
          this.paymentsToday = 0; // Asignar 0 si el array está vacío
        }
    
        console.log('Pagos realizados hoy:', this.paymentsToday);
      },
      error: (error) => {
        console.error('Error al obtener los pagos realizados hoy:', error);
      }
    });

    this.paymentService.getPaymentsByDetails().subscribe({
      next: (payments) => {
        this.totalTickets = payments.length;
        console.log('Total de tickets:', this.totalTickets);
      }
    })

    this.userService.getUsers().subscribe({
      next: (users) => {
        this.totalUser = users.length;
        console.log('Total de usuarios:', this.totalUser);
      },
      error: (error) => {
        console.error('Error al obtener el total de usuarios:', error);
      }
    })

    this.userService.getUsersByMonth().subscribe({
      next: (users) => {
        console.log('Usuarios por mes:', users);

        // Procesar los datos para la gráfica de usuarios
        this.monthUsers = users.map(user => ({
          mes: user.mes, // Mes del registro
          cantidadUsuarios: parseInt(user.cantidadUsuarios, 10) // Cantidad de usuarios registrados
        }));

        console.log('Usuarios procesados para la gráfica:', this.monthUsers);

        // Preparar datos para la gráfica de usuarios
        this.prepareUserChart();
      },
      error: (error) => {
        console.error('Error al obtener los usuarios por mes:', error);
      }
    });

    this.userService.getUsersToday().subscribe({
      next: (users) => {
        // Convertir la respuesta en un array si no lo es
        const usersArray = Array.isArray(users) ? users : [users];
    
        // Acceder al primer elemento del array y asignar el valor a la variable
        if (usersArray.length > 0) {
          const firstItem = usersArray[0];
          this.usersToday = firstItem.usuariosHoy ? parseInt(firstItem.usuariosHoy, 10) : 0; // Convertir a número si es válido
        } else {
          this.usersToday = 0; // Asignar 0 si el array está vacío
        }
    
        console.log('Usuarios registrados hoy:', this.usersToday);
      },
      error: (error) => {
        console.error('Error al obtener los usuarios registrados hoy:', error);
      }
    });

    this.initChart();
  }

  initChart() {
    if (isPlatformBrowser(this.platformId)) {
      const documentStyle = getComputedStyle(document.documentElement);
      const textColor = documentStyle.getPropertyValue('--p-text-color');
      const surfaceBorder = documentStyle.getPropertyValue('--p-content-border-color');

      const payments = this.paymentService.getPaymentsByMonth();

      payments.subscribe({
        next: (data) => {
          const monthNames = [
            "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
            "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
          ];

          const labels = data.map(payment => {
            const [year, month] = payment.mes.split("-");
            return `${monthNames[parseInt(month, 10) - 1]} ${year}`;
          });

          const chartData = data.map(payment => payment.cantidadPagos);

          this.basicData = {
            labels: labels,
            datasets: [
              {
                label: 'Cantidad de Pagos',
                data: chartData,
                backgroundColor: 'rgba(238, 251, 7, 0.7)',
                borderColor: '#868d03',
                borderWidth: 1
              }
            ]
          };

          this.basicOptions = {
            responsive: true,
            plugins: {
              legend: {
                labels: {
                  color: textColor,
                  font: {
                    family: 'Comfortaa, Arial, sans-serif',
                    size: 14,
                    weight: 'bold'
                  }
                }
              },
              title: {
            display: true,
            text: 'Total de Pagos',
            color: textColor,
            font: {
              family: 'Comfortaa, Arial, sans-serif',
              size: 18,
              weight: 'bold'
            }
          }
            },
            scales: {
              x: {
                ticks: {
                  color: textColor,
                  font: {
                    family: 'Comfortaa, Arial, sans-serif',
                    size: 12
                  }
                },
                grid: {
                  color: surfaceBorder
                }
              },
              y: {
                ticks: {
                  color: textColor,
                  font: {
                    family: 'Comfortaa, Arial, sans-serif',
                    size: 12
                  }
                },
                grid: {
                  color: surfaceBorder
                }
              }
            }
          };
        },
        error: (error) => {
          console.error('Error al obtener los pagos por mes:', error);
        }
      });
    }
  }

  prepareUserChart() {
    const monthNames = [
      "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
      "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    const labels = this.monthUsers.map(user => {
      const [year, month] = user.mes.split("-");
      return `${monthNames[parseInt(month, 10) - 1]} ${year}`;
    });

    const chartData = this.monthUsers.map(user => user.cantidadUsuarios);

    this.userChartData = {
      labels: labels,
      datasets: [
        {
          label: 'Usuarios Registrados por Mes',
          data: chartData,
          backgroundColor: 'rgba(238, 251, 7, 0.7)',
          borderColor: '#868d03',
          borderWidth: 1
        }
      ]
    };

this.userChartOptions = {
  responsive: true,
  plugins: {
    legend: {
      labels: {
        color: '#ffffff',
        font: {
          family: 'Comfortaa', // Cambia aquí la fuente
          size: 14,
          weight: 'bold'
        }
      }
    },
    title: {
      display: true,
      text: 'Total de Usuarios',
      color: '#ffffff',
      font: {
        family: 'Comfortaa',
        size: 18,
        weight: 'bold'
      }
    }
  },
  scales: {
    x: {
      ticks: {
        color: '#ffffff',
        font: {
          family: 'Comfortaa',
          size: 12
        }
      },
      grid: {
        color: '#495057'
      }
    },
    y: {
      ticks: {
        color: '#ffffff',
        font: {
          family: 'Comfortaa',
          size: 12
        }
      },
      grid: {
        color: '#495057'
      }
    }
  }
};
  }
}
