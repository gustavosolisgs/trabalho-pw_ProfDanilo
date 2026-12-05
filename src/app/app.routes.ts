import { Routes } from '@angular/router';
import { Produtos } from './pages/produtos/produtos';
import { Vendas } from './pages/vendas/vendas';

export const routes: Routes = [
  { path: '', redirectTo: 'produtos', pathMatch: 'full' },
  { path: 'produtos', component: Produtos },
  { path: 'vendas', component: Vendas },
];
