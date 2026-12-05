import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TagModule } from 'primeng/tag';
import { CardModule } from 'primeng/card';
import { ToolbarModule } from 'primeng/toolbar';

import { Categoria } from '../../models/categoria';
import { Produto } from '../../models/produto';
import { CategoriaService } from '../../services/categoria.service';
import { ProductService } from '../../services/product.service';
import { mensagemErro } from '../../utils/erro';

@Component({
  selector: 'app-produtos',
  imports: [
    FormsModule,
    CurrencyPipe,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    InputNumberModule,
    SelectModule,
    ToggleSwitchModule,
    TagModule,
    CardModule,
    ToolbarModule,
  ],
  templateUrl: './produtos.html',
  styleUrl: './produtos.css',
})
export class Produtos implements OnInit {
  private produtoService = inject(ProductService);
  private categoriaService = inject(CategoriaService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  produtos = signal<Produto[]>([]);
  categorias = signal<Categoria[]>([]);
  carregando = signal(false);

  // controle dos modais
  mostrarDialogProduto = false;
  mostrarDialogCategoria = false;

  // objetos ligados aos formulários
  produto: any = {};
  categoria: Categoria = { nome: '', descricao: '' };

  ngOnInit(): void {
    this.listarProdutos();
    this.listarCategorias();
  }

  listarProdutos() {
    this.carregando.set(true);
    this.produtoService.listar().subscribe({
      next: (dados) => {
        this.produtos.set(dados);
        this.carregando.set(false);
      },
      error: (e) => {
        this.carregando.set(false);
        this.mostrarErro('Erro ao carregar produtos', mensagemErro(e));
      },
    });
  }

  listarCategorias() {
    this.categoriaService.listar().subscribe({
      next: (dados) => this.categorias.set(dados),
      error: (e) => this.mostrarErro('Erro ao carregar categorias', mensagemErro(e)),
    });
  }

  novoProduto() {
    this.produto = { nome: '', descricao: '', preco: null, estoque: 0, ativo: true, categoriaId: null };
    this.mostrarDialogProduto = true;
  }

  editarProduto(p: Produto) {
    // copia os dados para não alterar a linha da tabela antes de salvar
    this.produto = { ...p, categoriaId: p.categoria.id };
    this.mostrarDialogProduto = true;
  }

  salvarProduto(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.messageService.add({ severity: 'warn', summary: 'Atenção', detail: 'Preencha os campos obrigatórios.' });
      return;
    }

    // o backend espera a categoria como objeto { id }
    const dados: Produto = {
      nome: this.produto.nome,
      descricao: this.produto.descricao,
      preco: this.produto.preco,
      estoque: this.produto.estoque,
      ativo: this.produto.ativo,
      categoria: { id: this.produto.categoriaId },
    };

    if (this.produto.id) {
      this.produtoService.atualizar(this.produto.id, dados).subscribe({
        next: () => this.depoisDeSalvar('Produto atualizado com sucesso!'),
        error: (e) => this.mostrarErro('Erro ao atualizar produto', mensagemErro(e)),
      });
    } else {
      this.produtoService.salvar(dados).subscribe({
        next: () => this.depoisDeSalvar('Produto cadastrado com sucesso!'),
        error: (e) => this.mostrarErro('Erro ao cadastrar produto', mensagemErro(e)),
      });
    }
  }

  depoisDeSalvar(mensagem: string) {
    this.mostrarDialogProduto = false;
    this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: mensagem });
    this.listarProdutos();
  }

  excluirProduto(p: Produto) {
    this.confirmationService.confirm({
      header: 'Confirmação',
      message: 'Deseja excluir o produto ' + p.nome + '?',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',
      accept: () => {
        this.produtoService.excluir(p.id!).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Produto excluído.' });
            this.listarProdutos();
          },
          error: () => {
            // normalmente dá erro quando o produto já está em alguma venda
            this.mostrarErro('Erro ao excluir', 'Não foi possível excluir. O produto pode estar em alguma venda.');
          },
        });
      },
    });
  }

  novaCategoria() {
    this.categoria = { nome: '', descricao: '' };
    this.mostrarDialogCategoria = true;
  }

  salvarCategoria(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    this.categoriaService.salvar(this.categoria).subscribe({
      next: (nova) => {
        this.mostrarDialogCategoria = false;
        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Categoria cadastrada!' });
        this.listarCategorias();
        // se o cadastro de produto estiver aberto já deixa a categoria nova selecionada
        if (this.mostrarDialogProduto) {
          this.produto.categoriaId = nova.id;
        }
      },
      error: (e) => this.mostrarErro('Erro ao salvar categoria', mensagemErro(e)),
    });
  }

  mostrarErro(titulo: string, detalhe: string) {
    this.messageService.add({ severity: 'error', summary: titulo, detail: detalhe });
  }
}
