"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DELIVERY_ADDRESS } from "@/lib/delivery";
import { formatBRL } from "@/lib/utils";

type ExternalGift = {
  id: number;
  slug: string;
  title: string;
  amountCents: number;
};

export default function ExternalGiftChoice({
  gift,
  externalUrl,
}: {
  gift: ExternalGift;
  externalUrl: string;
}) {
  const router = useRouter();
  const [guestName, setGuestName] = useState("");
  const [message, setMessage] = useState("");
  const [choice, setChoice] = useState<"pix" | "store">("pix");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleContinue() {
    setLoading(true);
    setError(null);

    if (choice === "pix") {
      const params = new URLSearchParams({
        metodo: "pix",
        nome: guestName.trim(),
        recado: message.trim(),
      });
      router.push(`/presente/${gift.slug}?${params.toString()}`);
      return;
    }

    try {
      const response = await fetch("/api/store-intents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          giftId: gift.id,
          guestName: guestName.trim(),
          message: message.trim(),
        }),
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? "Não foi possível registrar seu presente.");
      }
      window.location.assign(externalUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível abrir a loja.");
      setLoading(false);
    }
  }

  return (
    <div className="rounded-[32px] border border-ink/15 bg-paper p-6 shadow-[0_24px_60px_-40px_rgba(35,77,132,0.4)] sm:p-9">
      <ol className="mb-8 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em]">
        <li className="flex items-center gap-2 text-ink font-bold">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-current text-[10px]">1</span>
          Recado e escolha
        </li>
        <span className="hairline h-px flex-1" />
        <li className="flex items-center gap-2 text-ink/35">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-current text-[10px]">2</span>
          Pagamento
        </li>
      </ol>

      <div className="space-y-6">
        <div className="rounded-3xl bg-cream-deep/60 border border-ink/10 p-5">
          <span className="text-[10px] uppercase tracking-[0.24em] text-ink-soft font-semibold">
            Presente escolhido
          </span>
          <p className="font-display mt-1 text-2xl leading-tight text-ink">{gift.title}</p>
          <p className="font-display mt-2 text-3xl text-serenity-deep font-semibold">
            {formatBRL(gift.amountCents)}
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="external-guest-name" className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft">
            Seu nome <span className="font-normal normal-case tracking-normal">(opcional)</span>
          </label>
          <input
            id="external-guest-name"
            value={guestName}
            onChange={(event) => setGuestName(event.target.value.slice(0, 80))}
            placeholder="Ex.: Padrinho João, Família Silva..."
            className="w-full rounded-2xl border border-ink/15 bg-cream/50 px-4 py-3.5 text-base text-ink outline-none transition focus:border-ink focus:bg-paper"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="external-message" className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft">
            Recado para Isaac &amp; Sarah <span className="font-normal normal-case tracking-normal">(opcional)</span>
          </label>
          <textarea
            id="external-message"
            value={message}
            onChange={(event) => setMessage(event.target.value.slice(0, 480))}
            rows={4}
            placeholder="Escreva sua mensagem com carinho. Os noivos vão guardar cada recado."
            className="w-full resize-none rounded-2xl border border-ink/15 bg-cream/50 px-4 py-3.5 text-base text-ink outline-none transition focus:border-ink focus:bg-paper"
          />
          <p className="text-right text-xs text-ink-soft">{message.length}/480</p>
        </div>

        <div className="rounded-3xl border border-dashed border-serenity-deep/35 bg-paper-blue/50 p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-serenity-deep">
            Endereço para entrega dos presentes comprados na loja
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink">
            {DELIVERY_ADDRESS}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-ink-soft">
            Se comprar na loja, cadastre este endereço na entrega. Se optar por PIX, nenhuma entrega é necessária.
          </p>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft block">
            Como você quer presentear?
          </span>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setChoice("pix")}
              className={`flex flex-col items-center justify-center gap-1 rounded-2xl border p-4 text-center transition-all cursor-pointer ${
                choice === "pix"
                  ? "border-ink bg-ink text-cream shadow-sm"
                  : "border-ink/20 bg-cream/40 text-ink hover:border-ink/40"
              }`}
            >
              <span className="font-bold text-sm tracking-wide">Pagar o valor em PIX para os noivos</span>
              <span className="text-[11px] opacity-80">QR Code na hora</span>
            </button>
            <button
              type="button"
              onClick={() => setChoice("store")}
              className={`flex flex-col items-center justify-center gap-1 rounded-2xl border p-4 text-center transition-all cursor-pointer ${
                choice === "store"
                  ? "border-ink bg-ink text-cream shadow-sm"
                  : "border-ink/20 bg-cream/40 text-ink hover:border-ink/40"
              }`}
            >
              <span className="font-bold text-sm tracking-wide">Comprar na loja</span>
              <span className="text-[11px] opacity-80">Abre o produto online</span>
            </button>
          </div>
        </div>

        {error ? (
          <p className="rounded-2xl border border-terracotta/40 bg-cream-deep p-4 text-sm text-ink">{error}</p>
        ) : null}

        <button
          type="button"
          onClick={handleContinue}
          disabled={loading}
          className="w-full rounded-full bg-ink px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition-all hover:-translate-y-0.5 hover:bg-serenity-deep disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Aguarde um instante..." : "Continuar →"}
        </button>
        <p className="text-center text-xs text-ink-soft">
          Seu nome e recado ficam registrados para os noivos antes de você seguir para a loja.
        </p>
      </div>

      <Link
        href="/#lista"
        className="mt-8 block text-center text-xs uppercase tracking-[0.2em] text-ink-soft transition-colors hover:text-ink"
      >
        ← Voltar para a lista
      </Link>
    </div>
  );
}
