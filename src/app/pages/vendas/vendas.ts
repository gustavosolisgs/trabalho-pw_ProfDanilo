import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { TabsModule } from 'primeng/tabs';

import { Produto } from '../../models/produto';
import { Venda } from '../../models/venda';
import { ProductService } from '../../services/product.service';
import { VendaService } from '../../services/venda.service';
import { mensagemErro } from '../../utils/erro';

// item do carrinho (ainda não foi enviado para o backend)
interface ItemCarrinho {
  produto: Produto;
  quantidade: number;
}

@Component({
  selector: 'app-vendas',
  imports: [
    FormsModule,
    CurrencyPipe,
    DatePipe,
    TableModule,
    ButtonModule,
    SelectModule,
    InputNumberModule,
    CardModule,
    TagModule,
    DialogModule,
    TabsModule,
  ],
  templateUrl: './vendas.html',
  styleUrl: './vendas.css',
})
export class Vendas implements OnInit {
  private produtoService = inject(ProductService);
  private vendaService = inject(VendaService);
  private messageService = inject(MessageService);

  abaAtual = 'nova';

  produtos = signal<Produto[]>([]);
  carrinho = signal<ItemCarrinho[]>([]);
  vendas = signal<Venda[]>([]);
  carregandoVendas = signal(false);

  produtoSelecionado: Produto | null = null;
  quantidade = 1;

  vendaSelecionada: Venda | null = null;
  mostrarDetalhes = false;

  // só mostra produtos ativos e com estoque
  produtosDisponiveis = computed(() => this.produtos().filter((p) => p.ativo && p.estoque > 0));

  // total é recalculado sempre que o carrinho muda
  total = computed(() => {
    let soma = 0;
    for (const item of this.carrinho()) {
      soma += item.produto.preco * item.quantidade;
    }
    return soma;
  });

  ngOnInit(): void {
    this.listarProdutos();
    this.listarVendas();
  }

  listarProdutos() {
    this.produtoService.listar().subscribe({
      next: (dados) => this.produtos.set(dados),
      error: (e) => this.mostrarErro('Erro ao carregar produtos', mensagemErro(e)),
    });
  }

  listarVendas() {
    this.carregandoVendas.set(true);
    this.vendaService.listar().subscribe({
      next: (dados) => {
        this.vendas.set(dados);
        this.carregandoVendas.set(false);
      },
      error: (e) => {
        this.carregandoVendas.set(false);
        this.mostrarErro('Erro ao carregar vendas', mensagemErro(e));
      },
    });
  }

  adicionarItem() {
    if (!this.produtoSelecionado) {
      this.messageService.add({ severity: 'warn', summary: 'Atenção', detail: 'Selecione um produto.' });
      return;
    }
    if (!this.quantidade || this.quantidade < 1) {
      this.messageService.add({ severity: 'warn', summary: 'Atenção', detail: 'A quantidade deve ser no mínimo 1.' });
      return;
    }

    const lista = this.carrinho();
    const itemExistente = lista.find((i) => i.produto.id === this.produtoSelecionado!.id);
    const quantidadeTotal = (itemExistente ? itemExistente.quantidade : 0) + this.quantidade;

    if (quantidadeTotal > this.produtoSelecionado.estoque) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Estoque insuficiente',
        detail: 'Só tem ' + this.produtoSelecionado.estoque + ' unidade(s) em estoque.',
      });
      return;
    }

    if (itemExistente) {
      // se o produto já está no carrinho só soma a quantidade
      itemExistente.quantidade = quantidadeTotal;
      this.carrinho.set([...lista]);
    } else {
      this.carrinho.set([...lista, { produto: this.produtoSelecionado, quantidade: this.quantidade }]);
    }

    this.produtoSelecionado = null;
    this.quantidade = 1;
  }

  alterarQuantidade(item: ItemCarrinho, novaQuantidade: number) {
    if (!novaQuantidade || novaQuantidade < 1) novaQuantidade = 1;
    if (novaQuantidade > item.produto.estoque) novaQuantidade = item.produto.estoque;
    item.quantidade = novaQuantidade;
    this.carrinho.set([...this.carrinho()]);
  }

  removerItem(item: ItemCarrinho) {
    this.carrinho.set(this.carrinho().filter((i) => i !== item));
  }

  limparCarrinho() {
    this.carrinho.set([]);
    this.produtoSelecionado = null;
    this.quantidade = 1;
  }

  finalizarVenda() {
    if (this.carrinho().length === 0) {
      this.messageService.add({ severity: 'warn', summary: 'Atenção', detail: 'Adicione pelo menos um produto.' });
      return;
    }

    // monta o JSON igual o exemplo do PDF (sem usuário)
    const venda: Venda = {
      status: 'FINALIZADA',
      itens: this.carrinho().map((item) => ({
        produto: { id: item.produto.id! },
        quantidade: item.quantidade,
        precoUnitario: item.produto.preco,
      })),
    };

    this.vendaService.salvar(venda).subscribe({
      next: (vendaSalva) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sucesso',
          detail: 'Venda #' + vendaSalva.id + ' realizada com sucesso!',
        });
        this.limparCarrinho();
        this.listarVendas();
      },
      error: (e) => this.mostrarErro('Erro ao finalizar venda', mensagemErro(e)),
    });
  }

  quantidadeItens(venda: Venda): number {
    let qtd = 0;
    for (const item of venda.itens) {
      qtd += item.quantidade;
    }
    return qtd;
  }

  verDetalhes(venda: Venda) {
    this.vendaSelecionada = venda;
    this.mostrarDetalhes = true;
  }

  mostrarErro(titulo: string, detalhe: string) {
    this.messageService.add({ severity: 'error', summary: titulo, detail: detalhe });
  }
}
