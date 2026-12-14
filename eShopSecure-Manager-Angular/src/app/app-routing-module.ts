import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Products } from './ui/products/products';
import { Customers } from './ui/customers/customers';
import { canActivateAuthRole } from './guards/auth-guard';

const routes: Routes = [
  { path: 'products', component: Products, canActivate: [canActivateAuthRole], data: { roles: ['ADMIN'] } },
  { path: 'customers', component: Customers, canActivate: [canActivateAuthRole], data: { roles: ['USER'] } },
  // Optional: add a Forbidden component once created, and change router.parseUrl('/') to '/forbidden' in auth-guard.ts
  // { path: 'forbidden', component: Forbidden },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
