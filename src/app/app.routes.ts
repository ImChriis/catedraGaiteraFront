import { Routes } from '@angular/router';
import { LayoutComponent } from './@core/layout/layout.component';
import { AdminLayoutComponent } from './@core/admin-layout/admin-layout.component';
import { AuthGuard } from './@core/guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        component: LayoutComponent,
        children: [
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () => import('../app/pages/home/home.component').then(m => m.HomeComponent),
                title: 'Inicio',
            },
            {
                path: 'home',
                pathMatch: 'full',
                loadComponent: () => import('../app/pages/home/home.component').then(m => m.HomeComponent),
                title: 'Inicio',
            },
            {
                path: 'login',
                loadComponent: () => import('../app/@core/auth/login/login.component').then(m => m.LoginComponent),
                title: 'Iniciar Sesión',
            },
            {
                path: 'register',
                loadComponent: () => import('../app/@core/auth/register/register.component').then(m => m.RegisterComponent),
                title: 'Registro',
            },
            {
                path: 'recover-password',
                loadComponent: () => import('../app/@core/auth/recover-password/recover-password.component').then(m => m.RecoverPasswordComponent),
                title: 'Recuperar Contraseña',
            },
            {
                path: 'activate-user',
                loadComponent: () => import('../app/@core/auth/activate-user/activate-user.component').then(m => m.ActivateUserComponent),
                title: 'Activar Usuario',
            },
            {
                path: 'home/about-us',
                loadComponent: () => import('../app/pages/about-us/about-us.component').then(m => m.AboutUsComponent),
                title: 'Sobre Nosotros',
            },
            {
                path: 'home/contact',
                loadComponent: () => import('../app/pages/contact/contact.component').then(m => m.ContactComponent),
                title: 'Contacto',
            },
            {
                path: 'home/terms',
                loadComponent: () => import('../app/pages/terms/terms.component').then(m => m.TermsComponent),
                title: 'Terminos y Condiciones',
            }
        ]
    },
    {
        path: '',
        component: LayoutComponent,
        canActivate: [AuthGuard], // Aquí puedes agregar guards si es necesario
        children: [
            {
                path: 'home/event/:id',
                loadComponent: () => import('../app/pages/events/events.component').then(m => m.EventsComponent),
                title: 'Evento',
            },
            {
                path: 'home/event/:id/sits',
                loadComponent: () => import('../app/pages/sits/sits.component').then(m => m.SitsComponent),
                title: 'Asientos    ',
            },
            {
                path: 'home/event/:id/sits/invoice',
                loadComponent: () => import('../app/pages/invoice/invoice.component').then(m => m.InvoiceComponent),
                title: 'Factura',
            },
            {
                path: 'home/event/:id/sits/invoice/payment',
                loadComponent: () => import('../app/pages/payment/payment.component').then(m => m.PaymentComponent),
                title: 'Pago',
            },
            {
                path: 'home/shopping',
                loadComponent: () => import('../app/pages/shopping/shopping.component').then(m => m.ShoppingComponent),
                title: 'Carrito de Compras',
            },
            {
                path: 'home/profile',
                loadComponent: () => import('../app/pages/profile/profile.component').then(m => m.ProfileComponent),
                title: 'Perfil',
            }
        ]
    },

    {
        path: '',
        component: AdminLayoutComponent,
        canActivate: [AuthGuard], // Aquí puedes agregar guards si es necesario
        children: [
            {
                path: 'admin/dashboard',
                loadComponent: () => import('../app/admin/dashboard/dashboard.component').then(m => m.DashboardComponent),
                title: 'Dashboard - Admin',
                
            },
            {
                path: 'admin/events',
                loadComponent: () => import('../app/admin/events/events.component').then(m => m.EventsComponent),
                title: 'Eventos - Admin',
            },
            {
                path: 'admin/eventTypes',
                loadComponent: () => import('../app/admin/event-types/event-types.component').then(m => m.EventTypesComponent),
                title: 'Tipos de Eventos - Admin',
            },
            {
                path: 'admin/payments',
                loadComponent: () => import('../app/admin/payments/payments.component').then(m => m.PaymentsComponent),
                title: 'Pagos - Admin',
            },
            {
                path: 'admin/places',
                loadComponent: () => import('../app/admin/places/places.component').then(m => m.PlacesComponent),
                title: 'Lugares - Admin',
            },
            {
                path: 'admin/zones',
                loadComponent: () => import('../app/admin/zones/zones.component').then(m => m.ZonesComponent),
                title: 'Zonas - Admin',
            },
            {
                path: 'admin/users',
                loadComponent: () => import('../app/admin/users/users.component').then(m => m.UsersComponent),
                title: 'Usuarios - Admin',
            },
            {
                path: 'admin/configuration',
                loadComponent: () => import('../app/admin/configuration/configuration.component').then(m => m.ConfigurationComponent),
                title: 'Configuración - Admin',
            },

        ]
    },
    {
        path: 'invoices/:idDetalles',
        loadComponent: () => import('../app/@core/invoice/invoice.component').then(m => m.InvoiceComponent),
        title: 'Factura',
    },
    {
        path: 'invoice/:noDocumento',
        loadComponent: () => import('../app/@core/invoice/invoice.component').then(m => m.InvoiceComponent),
        title: 'Factura',
    },
    {
        path: '**',
        loadComponent: () => import('../app/pages/not-found/not-found.component').then(m => m.NotFoundComponent),
        title: '404 Pagina no encontrada'
    },
];
