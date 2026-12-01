-- O model NewsletterInscricao já estava no schema, mas a tabela nunca foi
-- criada no banco (a inscrição na newsletter falhava em produção).

-- CreateTable
CREATE TABLE "NewsletterInscricao" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NewsletterInscricao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "NewsletterInscricao_email_key" ON "NewsletterInscricao"("email");
