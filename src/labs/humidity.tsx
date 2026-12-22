import { HumidityBlank } from "@/components/lab/g10/humidity";
import type { LabDefinition } from "./types";


function Content() {
  return <HumidityBlank variant="instruments" sheetName="Відносна вологість повітря"  />;
}

const lab: LabDefinition = {
  slug: "humidity",
  grade: 10,
  badge: "7.1",
  number: "№ 7",
  title: "Вимірювання відносної вологості повітря",
  goal: "виготовити установку для вимірювання відносної вологості повітря і з її допомогою виміряти відносну та абсолютну вологість повітря в кабінеті фізики.",
  equipment: "два однакові термометри, штатив із двома муфтами та лапками, склянка з водою кімнатної температури, шматочок марлі.",
  sheetName: "Відносна вологість повітря",
  meta: {
    title: "Вимірювання відносної вологості повітря — лабораторна робота № 7, 10 клас",
    description: "Виготовте психрометр і визначте відносну та абсолютну вологість повітря.",
  },
  Content,
};

export default lab;
