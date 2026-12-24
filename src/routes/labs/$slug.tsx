import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { LabOptionsProvider, parseOff, parseOn } from "@/components/lab/lab-options";
import { getLab, variantInfo } from "@/labs/registry";
import { parseNush } from "@/labs/nush-program";
import { isAvailable } from "@/labs/types";
import { baseTitle } from "@/labs/groups";
import { LabShell } from "@/components/lab/lab-shell";
import { OopProvider, parseOopLevel, type OopLevel } from "@/components/lab/oop-context";
import {
  GraphModeProvider,
  parseGraphMode,
  type GraphMode,
} from "@/components/lab/graph-task";

export const Route = createFileRoute("/labs/$slug")({
  // ?graph=manual | photo — режим графіка, обраний учителем у списку робіт
  // ?oop=3|4|5 — адаптований варіант для учня з ООП
  // ?nush=12.3 — робота відкрита зі списку НУШ (номер і клас за модельною програмою)
  // ?track=1 — фіксувати виходи зі сторінки (без нього не фіксуються); ?voice=0 — без озвучення (ООП)
  validateSearch: (
    search: Record<string, unknown>,
  ): { graph?: GraphMode; oop?: OopLevel; track?: 1; voice?: 0; nush?: string } => {
    const graph = parseGraphMode(search.graph);
    const oop = parseOopLevel(search.oop);
    return {
      ...(graph === "auto" ? {} : { graph }),
      ...(oop ? { oop } : {}),
      ...(parseOn(search.track) ? { track: 1 as const } : {}),
      ...(parseOff(search.voice) ? { voice: 0 as const } : {}),
      ...(parseNush(String(search.nush ?? "")) ? { nush: String(search.nush) } : {}),
    };
  },
  loader: ({ params }) => {
    const lab = getLab(params.slug);
    if (!lab || !isAvailable(lab)) {
      throw notFound();
    }
    return lab;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const v = variantInfo(loaderData);
    const title =
      loaderData.meta?.title ??
      `${baseTitle(loaderData)}${v.total > 1 ? ` — ${v.kind.toLowerCase()}` : ""} · PhysLabs`;
    const description = loaderData.meta?.description ?? baseTitle(loaderData);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { name: "robots", content: "noindex, nofollow" },
      ],
    };
  },
  component: LabPage,
  notFoundComponent: LabNotFound,
});

function LabPage() {
  const lab = Route.useLoaderData();
  const { graph, oop, track, voice, nush } = Route.useSearch();
  const navigate = useNavigate({ from: "/labs/$slug" });
  const Content = lab.Content;
  const setVoice = (on: boolean) =>
    navigate({ search: (prev) => ({ ...prev, voice: on ? undefined : (0 as const) }), replace: true });
  const setGraph = (m: GraphMode) =>
    navigate({ search: (prev) => ({ ...prev, graph: m === "auto" ? undefined : m }), replace: true });
  return (
    <LabOptionsProvider value={{ track: track === 1, voice: voice !== 0, setVoice, setGraph, nush }}>
    <OopProvider value={oop ?? 0}>
      <GraphModeProvider value={graph ?? "auto"}>
        <LabShell lab={lab} variant={variantInfo(lab)}>
          <Content />
        </LabShell>
      </GraphModeProvider>
    </OopProvider>
    </LabOptionsProvider>
  );
}

function LabNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold text-foreground">
        Лабораторну роботу не знайдено
      </h1>
      <p className="text-muted-foreground">
        Можливо, її ще не перенесено в онлайн-формат, або посилання застаріле.
      </p>
    </div>
  );
}
