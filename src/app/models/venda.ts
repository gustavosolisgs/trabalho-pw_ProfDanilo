export interface ItemVenda {
  id?: number;
  produto: { id?: number; nome?: string };
  quantidade: number;
  precoUnitario: number;
}

export interface Venda {
  id?: number;
  dataVenda?: string;
  status: string;
  valorTotal?: number;
  itens: ItemVenda[];
}
