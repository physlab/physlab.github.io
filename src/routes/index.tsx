import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/components/home/landing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PhysLabs — лабораторні роботи з фізики онлайн для 7–11 класів" },
      {
        name: "description",
        content:
          "Інтерактивні лабораторні роботи з фізики: з приладами, за відео чи в симуляції. Звіт у PDF, критерії оцінювання за наказом МОН № 722, підказки, графіки. Доступ — у крамниці.",
      },
      { property: "og:title", content: "PhysLabs — лабораторні роботи з фізики онлайн" },
      {
        property: "og:description",
        content: "Інтерактивні бланки лабораторних робіт з фізики для 7–11 класів зі звітом у PDF.",
      },
    ],
  }),
  component: Landing,
});
