import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { Menubar } from 'primeng/menubar';
import { Toast } from 'primeng/toast';
import { ConfirmDialog } from 'primeng/confirmdialog';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Menubar, Toast, ConfirmDialog],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  menu: MenuItem[] = [
    { label: 'Produtos', icon: 'pi pi-box', routerLink: '/produtos' },
    { label: 'Vendas', icon: 'pi pi-shopping-cart', routerLink: '/vendas' },
  ];
}
