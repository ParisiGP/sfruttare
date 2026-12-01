import { CheckoutSessaoRepository } from "@/modules/pagamento/checkoutSessao.repository";

import type { CondicaoProduto } from "../produto.types";
import {
  ehTamanhoDeFiltro,
  tamanhoPublico,
  toProdutoVitrineResumo,
} from "../produtoVitrine";
import {
  CATALOGO_POR_PAGINA,
  CONDICOES,
  FAIXAS_PRECO,
  faixaPorValor,
  type FaixaPreco,
} from "./catalogo.filtros";
import { CatalogoRepository } from "./catalogo.repository";
import type {
  CatalogoFiltros,
  CatalogoOpcao,
  CatalogoResultado,
} from "./catalogo.types";

type Faceta = {
  categoriaId: string;
  categoriaNome: string;
  tamanho: string;
  tamanhoBruto: string | null;
  condicao: CondicaoProduto | null;
  preco: number;
};

type Dimensao =
  | "categorias"
  | "tamanhos"
  | "condicoes"
  | "faixaPreco";

const RELACIONADOS_LIMITE = 4;

function dentroDaFaixa(
  preco: number,
  faixa: FaixaPreco
) {
  return (
    preco >= faixa.min &&
    (faixa.max === null || preco < faixa.max)
  );
}

/** Ordem natural de tamanhos: PP, P, M, G, GG... e depois números. */
const ORDEM_LETRAS = [
  "PP",
  "P",
  "M",
  "G",
  "GG",
  "XG",
  "XGG",
  "EG",
  "EGG",
];

function compararTamanhos(a: string, b: string) {
  const indiceA = ORDEM_LETRAS.indexOf(a);
  const indiceB = ORDEM_LETRAS.indexOf(b);

  if (indiceA !== -1 || indiceB !== -1) {
    if (indiceA === -1) return 1;
    if (indiceB === -1) return -1;
    return indiceA - indiceB;
  }

  const numeroA = Number.parseFloat(a);
  const numeroB = Number.parseFloat(b);

  if (!Number.isNaN(numeroA) && !Number.isNaN(numeroB)) {
    return numeroA - numeroB;
  }

  if (!Number.isNaN(numeroA)) return -1;
  if (!Number.isNaN(numeroB)) return 1;

  return a.localeCompare(b, "pt-BR");
}

export class CatalogoService {
  constructor(
    private catalogoRepository =
      new CatalogoRepository(),
    private checkoutSessaoRepository =
      new CheckoutSessaoRepository()
  ) { }

  async listar(
    filtros: CatalogoFiltros
  ): Promise<CatalogoResultado> {
    // Reserva de pagamento vencida devolve a peça antes de listar.
    await this.checkoutSessaoRepository.liberarExpiradas();

    const facetas = (
      await this.catalogoRepository.findFacetas()
    ).map<Faceta>((produto) => ({
      categoriaId: produto.categoriaId,
      categoriaNome: produto.categoria.nome,
      tamanho: tamanhoPublico(produto.tamanho),
      tamanhoBruto: produto.tamanho,
      condicao: produto.condicao,
      preco: Number(produto.preco),
    }));

    const faixa = faixaPorValor(filtros.faixaPreco);

    const passa = (
      faceta: Faceta,
      ignorar?: Dimensao
    ) =>
      (ignorar === "categorias" ||
        filtros.categorias.length === 0 ||
        filtros.categorias.includes(
          faceta.categoriaId
        )) &&
      (ignorar === "tamanhos" ||
        filtros.tamanhos.length === 0 ||
        filtros.tamanhos.includes(faceta.tamanho)) &&
      (ignorar === "condicoes" ||
        filtros.condicoes.length === 0 ||
        (faceta.condicao !== null &&
          filtros.condicoes.includes(
            faceta.condicao
          ))) &&
      (ignorar === "faixaPreco" ||
        faixa === null ||
        dentroDaFaixa(faceta.preco, faixa));

    const total = facetas.filter((faceta) =>
      passa(faceta)
    ).length;

    const tamanhosBrutos = [
      ...new Set(
        facetas
          .filter((faceta) =>
            filtros.tamanhos.includes(faceta.tamanho)
          )
          .map((faceta) => faceta.tamanhoBruto ?? "")
      ),
    ];

    const limite =
      CATALOGO_POR_PAGINA * filtros.pagina;

    const produtos =
      total === 0
        ? []
        : await this.catalogoRepository.findPagina(
            {
              categoriaIds: filtros.categorias,
              tamanhosBrutos:
                filtros.tamanhos.length > 0
                  ? tamanhosBrutos
                  : [],
              condicoes: filtros.condicoes,
              precoMin: faixa?.min ?? null,
              precoMax: faixa?.max ?? null,
            },
            filtros.ordem,
            limite
          );

    return {
      produtos: produtos.map(toProdutoVitrineResumo),
      total,
      temMais: total > limite,
      opcoes: {
        categorias: this.contar(
          facetas.filter((faceta) =>
            passa(faceta, "categorias")
          ),
          (faceta) => faceta.categoriaId,
          (faceta) => faceta.categoriaNome,
          filtros.categorias,
          new Map(
            facetas.map((faceta) => [
              faceta.categoriaId,
              faceta.categoriaNome,
            ])
          )
        ).sort((a, b) =>
          a.rotulo.localeCompare(b.rotulo, "pt-BR")
        ),
        tamanhos: this.contar(
          facetas.filter(
            (faceta) =>
              ehTamanhoDeFiltro(faceta.tamanho) &&
              passa(faceta, "tamanhos")
          ),
          (faceta) => faceta.tamanho,
          (faceta) => faceta.tamanho,
          filtros.tamanhos
        ).sort((a, b) =>
          compararTamanhos(a.valor, b.valor)
        ),
        condicoes: CONDICOES.map((condicao) => ({
          valor: condicao.valor,
          rotulo: condicao.rotulo,
          total: facetas.filter(
            (faceta) =>
              faceta.condicao === condicao.valor &&
              passa(faceta, "condicoes")
          ).length,
        })),
        faixasPreco: FAIXAS_PRECO.map((item) => ({
          valor: item.valor,
          rotulo: item.rotulo,
          total: facetas.filter(
            (faceta) =>
              dentroDaFaixa(faceta.preco, item) &&
              passa(faceta, "faixaPreco")
          ).length,
        })),
      },
    };
  }

  /**
   * Antes de mostrar uma peça: reserva de pagamento vencida devolve a
   * peça para a loja (senão ela apareceria "Reservada" sem motivo).
   */
  async liberarReservasVencidas() {
    await this.checkoutSessaoRepository.liberarExpiradas();
  }

  async listarRelacionados(
    produtoId: string,
    categoriaId: string
  ) {
    const produtos =
      await this.catalogoRepository.findRelacionados(
        produtoId,
        categoriaId,
        RELACIONADOS_LIMITE
      );

    return produtos.map(toProdutoVitrineResumo);
  }

  /**
   * Agrupa e conta. Opção já escolhida continua na lista mesmo com zero
   * peças, para o cliente conseguir desmarcá-la.
   */
  private contar(
    facetas: Faceta[],
    valorDe: (faceta: Faceta) => string,
    rotuloDe: (faceta: Faceta) => string,
    selecionados: string[],
    rotulosConhecidos = new Map<string, string>()
  ): CatalogoOpcao[] {
    const mapa = new Map<string, CatalogoOpcao>();

    for (const faceta of facetas) {
      const valor = valorDe(faceta);
      const atual = mapa.get(valor);

      if (atual) {
        atual.total += 1;
      } else {
        mapa.set(valor, {
          valor,
          rotulo: rotuloDe(faceta),
          total: 1,
        });
      }
    }

    for (const valor of selecionados) {
      if (!mapa.has(valor)) {
        mapa.set(valor, {
          valor,
          rotulo: rotulosConhecidos.get(valor) ?? valor,
          total: 0,
        });
      }
    }

    return [...mapa.values()];
  }
}
