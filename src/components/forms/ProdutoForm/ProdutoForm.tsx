"use client";

import { useRouter } from "next/navigation";
import {
  useActionState,
  useEffect,
  useMemo,
  useState,
  useRef,
  type ChangeEvent,
  type ReactNode,
} from "react";

import {
  criarProduto,
  editarProduto,
  type ProdutoActionState,
  type ProdutoSalvoResumo,
} from "@/modules/produto/actions";
import type { ProdutoAdminItem } from "@/modules/produto/produto.types";
import {
  calcularRepasse,
  obterConsignante,
  obterStatusRepasse,
  percentualValido,
} from "@/modules/consignacao/consignacao";
import { formatarPreco } from "@/lib/formatarPreco";

import styles from "./ProdutoForm.module.css";

type Categoria = {
  id: string;
  nome: string;
};

type ProdutoFormProps = {
  categorias: Categoria[];
  produto?: ProdutoAdminItem;
  /** Chamado depois de salvar, com o nome e a referência do que foi salvo. Quem não precisa disso pode ignorar o argumento. */
  onSaved?: (produto?: ProdutoSalvoResumo) => void;
};

type ImageRow = {
  key: string;
  url: string;
  ordem: number;
};

const initialState: ProdutoActionState = {
  ok: false,
  message: "",
};



const maxImageSizeInBytes =
  10 * 1024 * 1024;

export function ProdutoForm({
  categorias,
  produto,
  onSaved,
}: ProdutoFormProps) {
  const router =
    useRouter();

  const action =
    produto ? editarProduto : criarProduto;

  const [state, formAction, pending] =
    useActionState(action, initialState);

  const initialImages =
    useMemo(
      () =>
        produto?.imagens.map((imagem) => ({
          key: imagem.id,
          url: imagem.url,
          ordem: imagem.ordem,
        })) ?? [],
      [produto]
    );

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const [filePreviews, setFilePreviews] =
    useState<string[]>([]);

  const [clientError, setClientError] =
    useState("");

  const [formValues, setFormValues] =
    useState(() => ({
      nome: produto?.nome ?? "",
      marca: produto?.marca ?? "",
      cor: produto?.cor ?? "",
      referencia: produto?.referencia ?? "",
      tamanho: produto?.tamanho ?? "",
      descricao:
        produto?.descricao ?? "",
      categoriaId:
        produto?.categoriaId ?? "",
      preco:
        produto?.preco?.toString() ??
        "",
      estoque:
        String(
          produto?.estoque ?? 1
        ),
      pesoGramas:
        produto?.pesoGramas?.toString() ??
        "",
      alturaCm:
        produto?.alturaCm?.toString() ??
        "",
      larguraCm:
        produto?.larguraCm?.toString() ??
        "",
      comprimentoCm:
        produto?.comprimentoCm?.toString() ??
        "",
      tipo:
        produto?.tipo ??
        "BRECHO",
      status:
        produto?.status ??
        "DISPONIVEL",
      condicao:
        produto?.condicao ?? "",
      avarias:
        produto?.avarias ?? "",
      composicao:
        produto?.composicao ?? "",
      medidas:
        produto?.medidas ?? "",
      localEstoque:
        produto?.localEstoque ?? "",
    }));

  const [
    imagensAtuais,
    setImagensAtuais,
  ] = useState(
    produto?.imagens ?? []
  );

  const [referencia, setReferencia] =
    useState(
      produto?.referencia ?? ""
    );

  // Consignação: o consignante sai da referência enquanto se digita; o %
  // guardado não se perde se a referência deixar de ser CS por um instante.
  const [percentualRepasse, setPercentualRepasse] =
    useState(
      produto?.percentualRepasse?.toString() ?? ""
    );

  const consignante = obterConsignante(referencia);
  const repassado = Boolean(produto?.repassadoEm);

  useEffect(() => {
    if (state.ok && state.message) {
      router.refresh();
      onSaved?.(state.produto);
    }
  }, [state, onSaved, router]);

  useEffect(() => {
    return () => {
      filePreviews.forEach((url) =>
        URL.revokeObjectURL(url)
      );
    };
  }, [filePreviews]);

  function handleReferenciaChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    setReferencia(
      event.target.value.slice(0, 15)
    );
  }


  function updateField(
    field: keyof typeof formValues,
    value: string
  ) {
    setFormValues((current) => ({
      ...current,
      [field]: value,
    }));
  }



  function removeImage(
    imageId: string
  ) {
    setImagensAtuais(
      (current) =>
        current.filter(
          (imagem) =>
            imagem.id !== imageId
        )
    );
  }

  function handleFilePreview(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const files =
      Array.from(event.target.files ?? []);

    const invalidFile =
      files.find(
        (file) =>
          !file.type.startsWith("image/") ||
          file.size > maxImageSizeInBytes
      );

    if (invalidFile) {
      event.target.value = "";
      setClientError(
        "Envie apenas imagens com ate 10 MB."
      );
      setFilePreviews((current) => {
        current.forEach((url) =>
          URL.revokeObjectURL(url)
        );

        return [];
      });
      return;
    }

    setClientError("");

    setFilePreviews((current) => {
      current.forEach((url) =>
        URL.revokeObjectURL(url)
      );

      return files.map((file) =>
        URL.createObjectURL(file)
      );
    });
  }

  return (
    <form
      className={styles.form}
      action={formAction}
    >
      <div className={styles.heading}>
        <div>
          <h2>
            {produto
              ? "Editar produto"
              : "Novo produto"}
          </h2>
          <p>
            Dados comerciais, estoque, imagens e
            publicacao do item.
          </p>
        </div>
      </div>

      {produto && (
        <input
          type="hidden"
          name="id"
          value={produto.id}
        />
      )}

      {state.message && (
        <p
          className={
            state.ok
              ? styles.success
              : styles.error
          }
        >
          {state.message}
        </p>
      )}

      {clientError && (
        <p className={styles.error}>
          {clientError}
        </p>
      )}

      <section className={styles.section}>
        <h3>Dados</h3>

        <div className={styles.grid}>
          <Field label="Nome" required>
            <input
              name="nome"
              type="text"
              value={formValues.nome}
              required
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  nome:
                    event.target.value,
                }))
              }
            />
          </Field>

          <Field label="Marca">
            <input
              name="marca"
              type="text"
              value={formValues.marca}
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  marca:
                    event.target.value,
                }))
              }
            />
          </Field>

          <Field label="Cor">
            <input
              name="cor"
              type="text"
              maxLength={40}
              defaultValue={produto?.cor ?? ""}
              placeholder="Ex.: Bege"
            />
          </Field>

          <Field label="Referência">
            <input
              name="referencia"
              type="text"
              value={referencia}
              onChange={
                handleReferenciaChange
              }
              placeholder="Código da peça"
              maxLength={15}
            />
          </Field>

          <Field label="Tamanho">
            <input
              name="tamanho"
              type="text"
              value={formValues.tamanho}
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  tamanho:
                    event.target.value,
                }))
              }
            />
          </Field>

          <Field label="Categoria" required>
            <select
              name="categoriaId"
              required
              value={formValues.categoriaId}
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  categoriaId:
                    event.target.value,
                }))
              }
            >
              <option value="" disabled>
                Selecione
              </option>
              {categorias.map((categoria) => (
                <option
                  key={categoria.id}
                  value={categoria.id}
                >
                  {categoria.nome}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Descricao">
          <textarea
            name="descricao"
            value={
              formValues.descricao
            }
            onChange={(event) =>
              setFormValues(
                (current) => ({
                  ...current,
                  descricao:
                    event.target.value,
                })
              )
            }
          />
        </Field>
      </section>

      <section className={styles.section}>
        <h3>Preco e estoque</h3>

        <div className={styles.grid}>
          <Field label="Preco" required>
            <input
              name="preco"
              type="number"
              min="0"
              step="0.01"
              value={formValues.preco}
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  preco:
                    event.target.value,
                }))
              }
              required
            />
          </Field>

          <Field label="Estoque" required>
            <input
              name="estoque"
              type="number"
              min="0"
              value={formValues.estoque}
              onChange={(event) =>
                updateField(
                  "estoque",
                  event.target.value
                )
              }
              required
            />
          </Field>

          <Field label="Tipo" required>
            <select
              name="tipo"
              value={formValues.tipo}
              onChange={(event) =>
                updateField(
                  "tipo",
                  event.target.value
                )
              }
              required
            >
              <option value="BRECHO">
                Brecho
              </option>
              <option value="NA_ETIQUETA">
                Na etiqueta
              </option>
            </select>
          </Field>

          <Field label="Status" required>
            <select
              name="status"
              value={formValues.status}
              onChange={(event) =>
                updateField(
                  "status",
                  event.target.value
                )
              }
              required
            >
              <option value="DISPONIVEL">
                Disponivel
              </option>
              <option value="RESERVADO">
                Reservado
              </option>
              <option value="VENDIDO">
                Vendido
              </option>
              <option value="INATIVO">
                Inativo (fora da loja)
              </option>
            </select>
          </Field>

          <Field label="Local no estoque">
            <input
              name="localEstoque"
              type="text"
              maxLength={60}
              value={formValues.localEstoque}
              onChange={(event) =>
                updateField(
                  "localEstoque",
                  event.target.value
                )
              }
              placeholder="Ex.: Arara 2, caixa B"
            />
          </Field>

          <Field label="Peso (gramas)">
            <input
              name="pesoGramas"
              type="number"
              min="1"
              step="1"
              value={formValues.pesoGramas}
              onChange={(event) =>
                updateField(
                  "pesoGramas",
                  event.target.value
                )
              }
            />
          </Field>

          <Field label="Altura (cm)">
            <input
              name="alturaCm"
              type="number"
              min="1"
              step="1"
              value={formValues.alturaCm}
              onChange={(event) =>
                updateField(
                  "alturaCm",
                  event.target.value
                )
              }
            />
          </Field>

          <Field label="Largura (cm)">
            <input
              name="larguraCm"
              type="number"
              min="1"
              step="1"
              value={formValues.larguraCm}
              onChange={(event) =>
                updateField(
                  "larguraCm",
                  event.target.value
                )
              }
            />
          </Field>

          <Field label="Comprimento (cm)">
            <input
              name="comprimentoCm"
              type="number"
              min="1"
              step="1"
              value={formValues.comprimentoCm}
              onChange={(event) =>
                updateField(
                  "comprimentoCm",
                  event.target.value
                )
              }
            />
          </Field>
        </div>

        {(!formValues.pesoGramas ||
          !formValues.alturaCm ||
          !formValues.larguraCm ||
          !formValues.comprimentoCm) && (
          <p className={styles.fieldHint}>
            Preencha peso e dimensões para que o
            frete seja calculado automaticamente no
            checkout. Sem esses dados, um pacote
            padrão será usado como estimativa.
          </p>
        )}
      </section>

      {consignante && (
        <section className={styles.section}>
          <h3>Consignação</h3>

          <div className={styles.grid}>
            <Field label="Consignante">
              <input
                type="text"
                value={consignante}
                readOnly
                aria-readonly="true"
              />
            </Field>

            <Field label="% de repasse">
              <input
                name="percentualRepasse"
                type="number"
                min="0"
                max="100"
                step="0.01"
                inputMode="decimal"
                value={percentualRepasse}
                disabled={repassado}
                placeholder="Ex.: 40"
                onChange={(event) =>
                  setPercentualRepasse(
                    event.target.value
                  )
                }
              />
            </Field>
          </div>

          <p className={styles.fieldHint}>
            {resumoDoRepasse(
              formValues.preco,
              percentualRepasse
            )}
          </p>

          <p className={styles.fieldHint}>
            Status de repasse:{" "}
            {descreverStatusRepasse(
              formValues.status,
              produto?.repassadoEm ?? null
            )}
          </p>

          {repassado && (
            <p className={styles.fieldHint}>
              Desfaça o repasse na tela Consignados
              para editar o %.
            </p>
          )}

          {repassado &&
            formValues.status !== "VENDIDO" && (
              <p className={styles.error} role="alert">
                Esta peça já foi repassada ao consignante.
                Ao salvar fora de Vendido, o registro de
                repasse será zerado; acerte o valor com o
                consignante por fora.
              </p>
            )}
        </section>
      )}

      <section className={styles.section}>
        <h3>Condição</h3>

        <div className={styles.grid}>
          <Field label="Condição">
            <select
              name="condicao"
              value={formValues.condicao}
              onChange={(event) =>
                updateField(
                  "condicao",
                  event.target.value
                )
              }
            >
              <option value="">
                Não informado
              </option>
              <option value="NOVO">
                Novo
              </option>
              <option value="SEMINOVO">
                Seminovo
              </option>
              <option value="USADO">
                Usado
              </option>
            </select>
          </Field>

          <Field label="Composição">
            <input
              name="composicao"
              type="text"
              value={formValues.composicao}
              onChange={(event) =>
                updateField(
                  "composicao",
                  event.target.value
                )
              }
              placeholder="Ex.: 100% algodão"
            />
          </Field>
        </div>

        <Field label="Medidas">
          <textarea
            name="medidas"
            maxLength={300}
            value={formValues.medidas}
            onChange={(event) =>
              updateField(
                "medidas",
                event.target.value
              )
            }
            placeholder="Ex.: Busto 90 cm · Cintura 72 cm · Comprimento 105 cm"
          />
        </Field>

        <Field label="Avarias">
          <textarea
            name="avarias"
            value={formValues.avarias}
            onChange={(event) =>
              updateField(
                "avarias",
                event.target.value
              )
            }
            placeholder="Defeitos ou sinais de uso a informar ao cliente"
          />
        </Field>

        <p className={styles.fieldHint}>
          Avarias não descritas aqui dão direito a
          devolução, conforme nossa política de trocas.
        </p>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3>Imagens</h3>
        </div>

        {imagensAtuais.length > 0 && (
          <>
            <span>
              Imagens atuais
            </span>

            <div
              className={
                styles.previewGrid
              }
            >
              {imagensAtuais.map(
                (imagem) => (
                  <div
                    key={imagem.id}
                    className={
                      styles.imageCard
                    }
                  >

                    <img
                      src={imagem.url}
                      alt={
                        produto?.nome ??
                        "Imagem"
                      }
                    />
                    <button
                      type="button"
                      className={
                        styles.removeImageButton
                      }
                      onClick={() =>
                        removeImage(
                          imagem.id
                        )
                      }
                    >
                      ✕
                    </button>


                    <input
                      type="hidden"
                      name="imagemExistente"
                      value={
                        imagem.url
                      }
                    />

                    <input
                      type="hidden"
                      name="imagemExistentePublicId"
                      value={
                        imagem.publicId
                      }
                    />
                  </div>
                )
              )}
            </div>
          </>
        )}

        <Field label="Adicionar novas imagens">
          <input
            ref={fileInputRef}
            name="imagemArquivo"
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={handleFilePreview}
          />

          <button
            type="button"
            className={styles.uploadButton}
            onClick={() =>
              fileInputRef.current?.click()
            }
          >
            📷 Adicionar Fotos
          </button>
        </Field>

        {filePreviews.length > 0 && (
          <>
            <span>
              Novas imagens
            </span>

            <div
              className={
                styles.previewGrid
              }
            >
              {filePreviews.map(
                (url) => (
                  <div
                    key={url}
                    className={
                      styles.imageCard
                    }
                  >
                    <img
                      src={url}
                      alt="Preview"
                    />
                  </div>

                )
              )}

            </div>
            <span>
              {filePreviews.length}
              {" "}
              nova(s) imagem(ns)
            </span>
          </>
        )}
      </section>

      <div className={styles.actions}>
        <button
          type="submit"
          className={styles.submitButton}
          disabled={pending}
        >
          {pending
            ? "Salvando..."
            : "Salvar produto"}
        </button>
      </div>
    </form>
  );
}

/** "Repasse: R$ 19,96 (40% de R$ 49,90)" — ou o que falta para calcular. */
function resumoDoRepasse(
  preco: string,
  percentual: string
) {
  const precoNumero = Number(preco);
  const percentualNumero = Number(percentual);

  if (!percentualValido(percentualNumero)) {
    return percentual === ""
      ? "Sem % definido — o repasse fica indefinido até você informar."
      : "Informe um % maior que 0 e até 100.";
  }

  if (!(precoNumero > 0)) {
    return "Informe o preço para ver o repasse.";
  }

  return `Repasse: ${formatarPreco(
    calcularRepasse(precoNumero, percentualNumero)
  )} (${percentualNumero}% de ${formatarPreco(
    precoNumero
  )})`;
}

function descreverStatusRepasse(
  status: string,
  repassadoEm: string | null
) {
  const situacao = obterStatusRepasse({
    status,
    repassadoEm,
  });

  if (situacao === "REPASSADO") {
    return `Repassado em ${new Date(
      repassadoEm as string
    ).toLocaleDateString("pt-BR")}`;
  }

  return situacao === "A_REPASSAR"
    ? "A repassar"
    : "Em estoque";
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={styles.field}>
      <span>
        {label}
        {required ? " *" : ""}
      </span>
      {children}
    </label>
  );
}
