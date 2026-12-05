import { HttpErrorResponse } from '@angular/common/http';

// pega a mensagem de erro que veio do backend
export function mensagemErro(e: HttpErrorResponse): string {
  if (e.status === 0) {
    return 'Não foi possível conectar no backend (porta 8085).';
  }
  if (e.error && e.error.message) {
    return e.error.message;
  }
  return 'Erro ' + e.status;
}
