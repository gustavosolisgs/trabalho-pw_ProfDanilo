import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Venda } from '../models/venda';

@Injectable({ providedIn: 'root' })
export class VendaService {
  private http = inject(HttpClient);
  private url = '/api/vendas';

  listar(): Observable<Venda[]> {
    return this.http.get<Venda[]>(this.url);
  }

  salvar(obj: Venda): Observable<Venda> {
    return this.http.post<Venda>(this.url, obj);
  }

}
