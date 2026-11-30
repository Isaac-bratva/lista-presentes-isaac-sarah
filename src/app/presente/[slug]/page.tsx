import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import MemeCardVisual from "@/components/MemeCardVisual";
import WeddingBadge from "@/components/WeddingBadge";
import { getGiftBySlug, getSettings } from "@/lib/data";
import { formatBRL } from "@/lib/utils";
import GiftCheckout from "./GiftCheckout";
import ExternalGiftChoice from "@/components/ExternalGiftChoice";
import EditGiftLauncher from "./EditGiftLauncher";
import { DELIVERY_ADDRESS } from "@/lib/delivery";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ metodo?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [settings, gift] = await Promise.all([getSettings(), getGiftBySlug(slug)]);
  if (!gift) return { title: "Presente não encontrado" };
  return {
    title: `${gift.title} · ${settings.coupleTitle}`,
    description: gift.description,
  };
}

export default async function GiftPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { metodo } = await searchParams;
  const [settings, gift] = await Promise.all([getSettings(), getGiftBySlug(slug)]);

  if (!gift || !gift.isActive) notFound();

  const externalUrl = (gift.externalUrl ?? "").trim();
  const hasExternal = externalUrl.length > 0;
  const showPixCheckout = hasExternal && metodo === "pix";

  return (
    <div className="min-h-screen">
      <SiteHeader settings={settings} />

      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <nav className="mb-8 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-ink-soft">
          <Link href="/" className="transition-colors hover:text-ink">
            Início
          </Link>
          <span>/</span>
          <Link href="/#lista" className="transition-colors hover:text-ink">
            Lista de presentes
          </Link>
          <span>/</span>
          <span className="text-ink font-medium">{gift.title}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="animate-rise space-y-7">
            <div className="overflow-hidden rounded-[32px] border border-ink/15 shadow-sm">
              <MemeCardVisual gift={gift} />
            </div>

            <div>
              <WeddingBadge size="sm" className="mb-3 !items-start" />
              <p className="text-[11px] uppercase tracking-[0.32em] text-serenity-deep font-semibold">
                Opção escolhida
              </p>
              <h1 className="font-display mt-2 text-4xl leading-tight text-ink sm:text-5xl">
                {gift.title}
              </h1>
            </div>

            <dl className="grid grid-cols-2 gap-4">
              <div className="rounded-3xl border border-ink/15 bg-paper p-5">
                <dt className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-semibold">
                  {gift.isFlexible ? "A partir de" : "Valor do presente"}
                </dt>
                <dd className="font-display mt-1 text-3xl text-serenity-deep font-bold">
                  {formatBRL(gift.amountCents)}
                </dd>
              </div>
              <div className="rounded-3xl border border-ink/15 bg-paper p-5">
                <dt className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-semibold">
                  Formas de pagamento
                </dt>
                <dd className="font-display mt-1 text-2xl text-ink">
                  {hasExternal ? "PIX ou Loja" : "PIX ou Cartão"}
                </dd>
              </div>
            </dl>

            <div className="rounded-3xl border border-dashed border-ink/20 bg-paper-blue/40 p-6">
              <p className="font-display text-xl text-ink font-semibold">
                Como funciona para presentear {settings.coupleTitle.replace(/\s*&\s*/, " e ")}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {hasExternal
                  ? "Você pode enviar o valor por PIX para os noivos ou comprar o produto diretamente na loja online. Em ambos os casos, seu nome e seu recado ficam registrados com carinho."
                  : "Você pode optar por PIX instantâneo ou Cartão de Crédito (direcionamento para o WhatsApp dos noivos para envio do link de pagamento). Ao concluir, seu nome e seu recado ficam guardados com os noivos."}
              </p>
            </div>

            {hasExternal ? (
              <div className="rounded-3xl border border-serenity-deep/30 bg-paper-blue/60 p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-serenity-deep">
                  Endereço de entrega dos presentes comprados na loja
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink">{DELIVERY_ADDRESS}</p>
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                  Ao finalizar a compra na loja, cadastre este endereço para a entrega. Se escolher PIX, não é necessário enviar nada.
                </p>
              </div>
            ) : null}
          </div>

          <div className="animate-rise delay-1 lg:sticky lg:top-28 lg:self-start">
            {hasExternal && !showPixCheckout ? (
              <ExternalGiftChoice
                gift={{
                  id: gift.id,
                  slug: gift.slug,
                  title: gift.title,
                  amountCents: gift.amountCents,
                }}
                externalUrl={externalUrl}
              />
            ) : gift.isTaken ? (
              <div className="rounded-[32px] border border-ink/15 bg-paper p-8 text-center">
                <p className="text-[11px] uppercase tracking-[0.22em] text-ink-soft">
                  {gift.isReserved ? "Alguém está finalizando" : "Presente indisponível"}
                </p>
                <h2 className="font-display mt-3 text-3xl text-ink">
                  {gift.isReserved
                    ? "Este item está reservado agora"
                    : "Este presente já foi escolhido"}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  {gift.isReserved
                    ? "Outro convidado já abriu o pagamento. Se o PIX não for confirmado em até 3 horas, o item volta para a lista."
                    : "Os noivos já receberam este presente. Escolha outro item da lista."}
                </p>
                <Link
                  href="/#lista"
                  className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream"
                >
                  Ver outros presentes
                </Link>
              </div>
            ) : (
            <GiftCheckout
              gift={{
                id: gift.id,
                slug: gift.slug,
                title: gift.title,
                description: gift.description,
                amountCents: gift.amountCents,
                isFlexible: gift.isFlexible,
                isTaken: gift.isTaken,
              }}
              pix={{
                key: settings.pixKey,
                keyType: settings.pixKeyType,
                name: settings.pixName,
                city: settings.pixCity,
                note: settings.pixNote,
              }}
              creditCardUrl={settings.creditCardUrl ?? ""}
              whatsappNumber={settings.whatsappNumber ?? ""}
              pixOnly={hasExternal}
            />
            )}
          </div>
        </div>
      </div>

      <SiteFooter settings={settings} />
      <EditGiftLauncher
        gift={{
          id: gift.id,
          title: gift.title,
          description: gift.description,
          amountCents: gift.amountCents,
          imageUrl: gift.imageUrl,
          externalUrl: gift.externalUrl ?? "",
          emoji: gift.emoji,
          category: gift.category,
          memeBadge: gift.memeBadge,
          memeCaption: gift.memeCaption,
        }}
      />
    </div>
  );
}
