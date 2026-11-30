import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";

const ALLOWED_FILES: Record<string, { file: string; contentType: string }> = {
  "projeto.zip": {
    file: "lista-presentes-isaac-sarah.zip",
    contentType: "application/zip",
  },
  "documentacao.zip": {
    file: "BACKUP-DOCUMENTACAO-ISAAC-SARAH.zip",
    contentType: "application/zip",
  },
  "dossie.md": {
    file: "DOSSIE-TECNICO-OPERACIONAL-ISAAC-SARAH.md",
    contentType: "text/markdown; charset=utf-8",
  },
  "prompt-pdf.txt": {
    file: "PROMPT-PARA-GERAR-PDF.txt",
    contentType: "text/plain; charset=utf-8",
  },
  "atualizacao-loja.zip": {
    file: "ATUALIZACAO-LOJA-50.zip",
    contentType: "application/zip",
  },
  "ATUALIZACAO-LOJA-50.zip": {
    file: "ATUALIZACAO-LOJA-50.zip",
    contentType: "application/zip",
  },
  "instrucoes-loja.txt": {
    file: "INSTRUCOES-ATUALIZACAO-LOJA.txt",
    contentType: "text/plain; charset=utf-8",
  },
  "INSTRUCOES-ATUALIZACAO-LOJA.txt": {
    file: "INSTRUCOES-ATUALIZACAO-LOJA.txt",
    contentType: "text/plain; charset=utf-8",
  },
  "lista-presentes-isaac-sarah.zip": {
    file: "lista-presentes-isaac-sarah.zip",
    contentType: "application/zip",
  },
  "page.tsx": {
    file: "page.tsx",
    contentType: "text/plain; charset=utf-8",
  },
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const entry = ALLOWED_FILES[file];
  if (!entry) {
    return Response.json({ error: "Arquivo não encontrado" }, { status: 404 });
  }

  try {
    const fullPath = path.join(process.cwd(), "storage", entry.file);
    const data = await readFile(fullPath);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": entry.contentType,
        "Content-Length": String(data.byteLength),
        "Content-Disposition": `attachment; filename="${entry.file}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return Response.json(
      { error: "Arquivo de download ainda não foi gerado neste ambiente." },
      { status: 404 },
    );
  }
}
