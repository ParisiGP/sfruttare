-- Etapa 3 da auditoria: vitrine e estoque. Só acréscimos.
-- Obs.: a coluna antiga "Pedido"."precisaAtencao" (fora do schema) é
-- mantida de propósito; esta migration não remove nada.

-- AlterEnum
ALTER TYPE "ProdutoStatus" ADD VALUE 'INATIVO';

-- AlterTable
ALTER TABLE "Produto" ADD COLUMN "localEstoque" TEXT,
ADD COLUMN "medidas" TEXT;

-- AlterTable
ALTER TABLE "CheckoutSessao" ADD COLUMN "expiraEm" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "CheckoutSessaoItem" (
    "id" TEXT NOT NULL,
    "checkoutSessaoId" TEXT NOT NULL,
    "produtoId" TEXT NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "precoUnitario" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "CheckoutSessaoItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CheckoutSessaoItem_checkoutSessaoId_idx" ON "CheckoutSessaoItem"("checkoutSessaoId");

-- CreateIndex
CREATE INDEX "CheckoutSessaoItem_produtoId_idx" ON "CheckoutSessaoItem"("produtoId");

-- CreateIndex
CREATE INDEX "CheckoutSessao_status_expiraEm_idx" ON "CheckoutSessao"("status", "expiraEm");

-- CreateIndex
CREATE INDEX "Produto_status_createdAt_idx" ON "Produto"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "CheckoutSessaoItem" ADD CONSTRAINT "CheckoutSessaoItem_checkoutSessaoId_fkey" FOREIGN KEY ("checkoutSessaoId") REFERENCES "CheckoutSessao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckoutSessaoItem" ADD CONSTRAINT "CheckoutSessaoItem_produtoId_fkey" FOREIGN KEY ("produtoId") REFERENCES "Produto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
