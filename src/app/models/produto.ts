export interface Produto {
  id?: number;
  nome: string;
  descricao?: string;
  preco: number;
  estoque: number;
  ativo?: boolean;
  dataCadastro?: string;
  // no cadastro só precisa mandar o id da categoria
  categoria: { id?: number; nome?: string };
}
