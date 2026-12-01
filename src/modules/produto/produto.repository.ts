import { prisma } from "@/lib/prisma";
import { ConsignacaoRepository } from "@/modules/consignacao/consignacao.repository";
import { wherePublicoVisivel } from "./produtoVitrine";
import type {
  CondicaoProduto,
  ProdutoImagem,
  ProdutoImagemInput,
  ProdutoListFilters,
  ProdutoStatus,
  ProdutoTipo,
} from "./produto.types";

export type ProdutoWriteData = {
  nome: string;
  slug: string;
  descricao?: string;
  marca?: string;
  cor?: string;
  referencia?: string;
  tamanho?: string;
  preco: number;
  estoque: number;
  condicao?: CondicaoProduto;
  avarias?: string;
  composicao?: string;
  medidas?: string;
  localEstoque?: string;
  pesoGramas?: number;
  alturaCm?: number;
  larguraCm?: number;
  comprimentoCm?: number;
  categoriaId: string;
  tipo: ProdutoTipo;
  status: ProdutoStatus;
  /** Sempre calculado pelo servidor a partir da referência final (nunca digitado). */
  consignante?: string | null;
  /** `undefined` = não mexe; `null` = limpa. */
  percentualRepasse?: number | null;
  imagens?: ProdutoImagemInput[];
};

const consignacaoRepository =
  new ConsignacaoRepository();

export type ProdutoImportCreateData = Omit<
  ProdutoWriteData,
  "imagens"
>;

function buildWhere(
  filters: ProdutoListFilters = {},
  referenciasDuplicadas?: string[]
) {
  const where: Record<string, unknown> = {};

  if (filters.busca) {
    where.OR = [
      {
        nome: {
          contains: filters.busca,
          mode: "insensitive",
        },
      },
      {
        marca: {
          contains: filters.busca,
          mode: "insensitive",
        },
      },
      {
        descricao: {
          contains: filters.busca,
          mode: "insensitive",
        },
      },
      {
        referencia: {
          contains: filters.busca,
          mode: "insensitive",
        },
      },
    ];
  }

  if (filters.categoriaId) {
    where.categoriaId = filters.categoriaId;
  }

  if (filters.referencia) {
    where.referencia = {
      contains: filters.referencia,
      mode: "insensitive",
    };
  }

  if (filters.status && filters.status !== "TODOS") {
    where.status = filters.status;
  }

  if (filters.tipo && filters.tipo !== "TODOS") {
    where.tipo = filters.tipo;
  }

  if (filters.estoque === "COM_ESTOQUE") {
    where.estoque = {
      gt: 0,
    };
  }

  if (filters.estoque === "SEM_ESTOQUE") {
    where.estoque = 0;
  }

  if (filters.apenasReferenciasDuplicadas) {
    where.referencia = {
      in: referenciasDuplicadas ?? [],
    };
  }

  if (filters.consignante === "PROPRIOS") {
    where.consignante = null;
  } else if (filters.consignante) {
    where.consignante = filters.consignante;
  }

  return where;
}

function buildOrderBy(
  ordem: ProdutoListFilters["ordem"] = "vitrine"
) {

  if (ordem === "vitrine") {
    return [
      {
        ordem: "asc" as const,
      },
      {
        createdAt: "desc" as const,
      },
    ];
  }

  if (ordem === "nome") {
    return {
      nome: "asc" as const,
    };
  }

  if (ordem === "preco") {
    return {
      preco: "desc" as const,
    };
  }

  if (ordem === "estoque") {
    return {
      estoque: "asc" as const,
    };
  }

  return {
    createdAt: "desc" as const,
  };
}

export class ProdutoRepository {
  async create(data: ProdutoWriteData) {
    const { imagens = [], ...produto } = data;

    const ultimaOrdem = await prisma.produto.count();

    return prisma.produto.create({
      data: {
        ...produto,
        ordem: ultimaOrdem,

        imagens: {
          create: imagens.map((imagem) => ({
            url: imagem.url,
            publicId: imagem.publicId,
            ordem: imagem.ordem,
          })),
        },
      },
      include: this.includeRelations(),
    });
  }

  async update(
    id: string,
    data: ProdutoWriteData
  ) {
    const { imagens = [], ...produto } = data;

    return prisma.$transaction(async (tx) => {
      await tx.produto.update({
        where: {
          id,
        },
        data: produto,
      });

      // Repasse só existe para peça vendida: saiu de VENDIDO, zera.
      if (produto.status !== "VENDIDO") {
        await consignacaoRepository.zerarRepasse(id, tx);
      }

      await tx.produtoImagem.deleteMany({
        where: {
          produtoId: id,
        },
      });

      if (imagens.length > 0) {
        await tx.produtoImagem.createMany({
          data: imagens.map((imagem) => ({
            produtoId: id,
            url: imagem.url,
            publicId: imagem.publicId,
            ordem: imagem.ordem,
          })),
        });
      }

      return tx.produto.findUniqueOrThrow({
        where: {
          id,
        },
        include: this.includeRelations(),
      });
    });
  }

  async findById(id: string) {
    return prisma.produto.findUnique({
      where: {
        id,
      },
      include: this.includeRelations(),
    });
  }

  async findBySlug(slug: string) {
    return prisma.produto.findUnique({
      where: {
        slug,
      },
    });
  }

  async findBySlugPublico(slug: string) {
    return prisma.produto.findUnique({
      where: {
        slug,
      },
      include: this.includeRelations(),
    });
  }

  async findExistingReferences(
    referencias: string[]
  ) {
    if (referencias.length === 0) {
      return [];
    }

    const produtos =
      await prisma.produto.findMany({
        where: {
          referencia: {
            in: referencias,
          },
        },
        select: {
          referencia: true,
        },
      });

    return produtos
      .map((produto) => produto.referencia)
      .filter(
        (referencia): referencia is string =>
          Boolean(referencia)
      );
  }

  async findAll() {
    return prisma.produto.findMany({
      include: this.includeRelations(),
      orderBy: [
        {
          ordem: "asc",
        },
        {
          createdAt: "desc",
        },
      ],
    });
  }

  /**
   * Lista tudo o que bate com os filtros, sem paginar — é a listagem
   * do admin (`/admin/produtos`). A busca pública e a ordenação têm
   * caminhos próprios.
   */
  async findManyFiltered(
    filters: ProdutoListFilters
  ) {
    const referenciasDuplicadas =
      filters.apenasReferenciasDuplicadas
        ? (
          await this.findReferenciasDuplicadas()
        ).map((grupo) => grupo.referencia)
        : undefined;

    const where =
      buildWhere(filters, referenciasDuplicadas);

    const [produtos, total] =
      await prisma.$transaction([
        prisma.produto.findMany({
          where,
          include: this.includeRelations(),
          orderBy: buildOrderBy(filters.ordem),
        }),
        prisma.produto.count({
          where,
        }),
      ]);

    return {
      produtos,
      total,
    };
  }

  async findPublicoPorBusca(
    busca: string,
    limite?: number
  ) {
    return prisma.produto.findMany({
      where: {
        ...wherePublicoVisivel(),
        OR: [
          {
            nome: {
              contains: busca,
              mode: "insensitive",
            },
          },
          {
            marca: {
              contains: busca,
              mode: "insensitive",
            },
          },
          {
            descricao: {
              contains: busca,
              mode: "insensitive",
            },
          },
          {
            referencia: {
              contains: busca,
              mode: "insensitive",
            },
          },
          {
            categoria: {
              nome: {
                contains: busca,
                mode: "insensitive",
              },
            },
          },
        ],
      },
      include: this.includeRelations(),
      orderBy: [
        {
          ordem: "asc",
        },
        {
          createdAt: "desc",
        },
      ],
      ...(limite !== undefined
        ? { take: limite }
        : {}),
    });
  }

  /**
   * Mesmo filtro de `findPublicoPorBusca`, estendido com `cor` e
   * `tamanho` — usado no balcão de venda presencial (Bazar), onde achar
   * a peça rápido por essas características é mais útil do que no site.
   * Também traz peças `RESERVADO` (com o nome de quem reservou) — é
   * assim que o Balcão fecha a venda de uma peça reservada, seja a
   * reserva do próprio Balcão ou dos Produtos/site.
   */
  async findDisponiveisParaBalcao(busca: string) {
    return prisma.produto.findMany({
      where: {
        status: {
          in: ["DISPONIVEL", "RESERVADO"],
        },
        OR: [
          {
            nome: {
              contains: busca,
              mode: "insensitive",
            },
          },
          {
            marca: {
              contains: busca,
              mode: "insensitive",
            },
          },
          {
            descricao: {
              contains: busca,
              mode: "insensitive",
            },
          },
          {
            referencia: {
              contains: busca,
              mode: "insensitive",
            },
          },
          {
            cor: {
              contains: busca,
              mode: "insensitive",
            },
          },
          {
            tamanho: {
              contains: busca,
              mode: "insensitive",
            },
          },
        ],
      },
      include: {
        ...this.includeRelations(),
        reservas: {
          where: { status: "ATIVA" },
          select: { nomeCliente: true },
          take: 1,
        },
      },
      orderBy: [
        {
          ordem: "asc",
        },
        {
          createdAt: "desc",
        },
      ],
      take: 20,
    });
  }

  async findManyPorIds(ids: string[]) {
    if (ids.length === 0) {
      return [];
    }

    return prisma.produto.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });
  }

  async count(filters: ProdutoListFilters = {}) {
    return prisma.produto.count({
      where: buildWhere(filters),
    });
  }

  async metrics() {
    const [
      total,
      disponiveis,
      reservados,
      vendidos,
      semEstoque,
    ] = await prisma.$transaction([
      prisma.produto.count(),
      prisma.produto.count({
        where: {
          status: "DISPONIVEL",
        },
      }),
      prisma.produto.count({
        where: {
          status: "RESERVADO",
        },
      }),
      prisma.produto.count({
        where: {
          status: "VENDIDO",
        },
      }),
      prisma.produto.count({
        where: {
          estoque: 0,
        },
      }),
    ]);

    const gruposDuplicados =
      await this.findReferenciasDuplicadas();

    const referenciasDuplicadas =
      gruposDuplicados.reduce(
        (soma, grupo) => soma + grupo.total,
        0
      );

    return {
      total,
      disponiveis,
      reservados,
      vendidos,
      semEstoque,
      referenciasDuplicadas,
    };
  }

  async findReferenciasDuplicadas() {
    const grupos = await prisma.produto.groupBy({
      by: ["referencia"],
      where: {
        referencia: {
          not: null,
        },
        NOT: {
          referencia: "",
        },
      },
      _count: {
        referencia: true,
      },
      having: {
        referencia: {
          _count: {
            gt: 1,
          },
        },
      },
    });

    return grupos
      .filter(
        (grupo): grupo is typeof grupo & { referencia: string } =>
          Boolean(grupo.referencia)
      )
      .map((grupo) => ({
        referencia: grupo.referencia,
        total: grupo._count.referencia,
      }));
  }

  async createImages(
    produtoId: string,
    imagens: ProdutoImagemInput[]
  ) {
    if (imagens.length === 0) {
      return;
    }

    await prisma.produtoImagem.createMany({
      data: imagens.map((imagem) => ({
        produtoId,
        url: imagem.url,
        publicId: imagem.publicId,
        ordem: imagem.ordem,
      })),
    });
  }

  async createManyImported(
    produtos: ProdutoImportCreateData[]
  ) {
    if (produtos.length === 0) {
      return 0;
    }

    return prisma.$transaction(async (tx) => {
      const totalProdutos =
        await tx.produto.count();

      await tx.produto.createMany({
        data: produtos.map((produto, index) => ({
          ...produto,
          ordem: totalProdutos + index,
        })),
      });

      return produtos.length;
    });
  }

  async replaceImages(
    produtoId: string,
    imagens: ProdutoImagemInput[]
  ) {
    await prisma.$transaction(async (tx) => {
      await tx.produtoImagem.deleteMany({
        where: {
          produtoId,
        },
      });

      if (imagens.length === 0) {
        return;
      }

      await tx.produtoImagem.createMany({
        data: imagens.map((imagem) => ({
          produtoId,
          url: imagem.url,
          publicId: imagem.publicId,
          ordem: imagem.ordem,
        })),
      });
    });
  }

  async updateImageCrop(
    imagemId: string,
    crop: {
      zoom: number;
      offsetX: number;
      offsetY: number;
    }
  ) {
    return prisma.produtoImagem.update({
      where: {
        id: imagemId,
      },
      data: {
        zoom: crop.zoom,
        offsetX: crop.offsetX,
        offsetY: crop.offsetY,
      },
    });
  }

  async updateStatus(
    id: string,
    status: ProdutoStatus
  ) {
    return prisma.$transaction(async (tx) => {
      const produto = await tx.produto.update({
        where: {
          id,
        },
        data: {
          status,
        },
        include: this.includeRelations(),
      });

      // Mesma regra do cadastro: saiu de VENDIDO, o repasse é zerado.
      if (status !== "VENDIDO") {
        await consignacaoRepository.zerarRepasse(id, tx);
      }

      return produto;
    });
  }

  /** Valores distintos de `consignante`, pro filtro de /admin/produtos. */
  async listarConsignantes() {
    const grupos = await prisma.produto.groupBy({
      by: ["consignante"],
      where: { consignante: { not: null } },
      orderBy: { consignante: "asc" },
    });

    return grupos.flatMap((grupo) =>
      grupo.consignante ? [grupo.consignante] : []
    );
  }

  async hasPedidoItens(id: string) {
    const total =
      await prisma.pedidoItem.count({
        where: {
          produtoId: id,
        },
      });

    return total > 0;
  }

  async delete(id: string) {
    return prisma.produto.delete({
      where: {
        id,
      },
    });
  }

  async updateOrder(
    produtos: {
      id: string;
      ordem: number;
    }[]
  ) {
    await prisma.$transaction(
      produtos.map((produto) =>
        prisma.produto.update({
          where: {
            id: produto.id,
          },
          data: {
            ordem: produto.ordem,
          },
        })
      )
    );
  }

  async salvarEnquadramentoFotos(
    imagens: ProdutoImagem[]
  ) {
    await prisma.$transaction(
      imagens.map((imagem) =>
        prisma.produtoImagem.update({
          where: {
            id: imagem.id,
          },
          data: {
            zoom: imagem.zoom,
            offsetX: imagem.offsetX,
            offsetY: imagem.offsetY,
          },
        })
      )
    );
  }

  private includeRelations() {
    return {
      categoria: true,
      imagens: {
        orderBy: {
          ordem: "asc" as const,
        },
      },
    };
  }
}
