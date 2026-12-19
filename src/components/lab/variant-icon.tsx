import { Coins, FlaskConical, MonitorPlay, PlayCircle, Cpu } from "lucide-react";

/** Іконка для способу виконання варіанта (за ключовими словами назви) */
export function VariantIcon({ kind, className = "size-4" }: { kind: string; className?: string }) {
  const k = kind.toLowerCase();
  if (k.includes("відео")) return <PlayCircle className={className} aria-hidden />;
  if (k.includes("tinkercad")) return <Cpu className={className} aria-hidden />;
  if (k.includes("монет")) return <Coins className={className} aria-hidden />;
  if (k.includes("симуляц") || k.includes("phet")) return <MonitorPlay className={className} aria-hidden />;
  return <FlaskConical className={className} aria-hidden />;
}
