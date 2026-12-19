import {
  useCallback,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
} from "react";

/* ------------------------------------------------------------------ */
/*  ImageCanvas — блок, куди учень додає фото зі свого пристрою        */
/*  (знімки установки, скриншоти симуляції чи відео). Кожне фото       */
/*  автоматично розтягується на всю ширину сторінки зі збереженням      */
/*  пропорцій, фото йдуть одне під одним — так учителю зручно їх        */
/*  роздивитися і на сайті, і в PDF. Реалізовано звичайними <img>, а не */
/*  <canvas>, щоб html2canvas у lab-form.tsx знімав кожне фото з його   */
/*  реальною роздільністю.                                              */
/* ------------------------------------------------------------------ */

type PlacedImage = {
  id: string;
  src: string;
  /** Пропорції фото (ширина / висота). Задаються явно, щоб висота блоку
   *  була відома ще до декодування картинки — інакше в копії сторінки для
   *  PDF фото на мить має висоту 0 і розбиття на сторінки його розрізає. */
  aspect: number;
};

// Довша сторона фото після оптимізації. 1600px — достатньо для чіткого
// друку на всю ширину A4, але не роздуває base64.
const MAX_IMAGE_SIDE = 1600;

let uidCounter = 0;
function nextId(): string {
  uidCounter += 1;
  return `photo-${Date.now()}-${uidCounter}`;
}

/** Зчитує файл як зображення і за потреби стискає його так, щоб довша
 *  сторона не перевищувала MAX_IMAGE_SIDE — якість лишається достатньою
 *  для друку, а PDF не роздувається через мегапіксельні фото з телефона. */
async function fileToOptimizedImage(file: File): Promise<{
  src: string;
  naturalWidth: number;
  naturalHeight: number;
}> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Не вдалося прочитати зображення"));
    el.src = rawDataUrl;
  });

  const { naturalWidth, naturalHeight } = img;
  const longestSide = Math.max(naturalWidth, naturalHeight);

  if (!naturalWidth || !naturalHeight || longestSide <= MAX_IMAGE_SIDE) {
    return { src: rawDataUrl, naturalWidth, naturalHeight };
  }

  const scale = MAX_IMAGE_SIDE / longestSide;
  const targetWidth = Math.round(naturalWidth * scale);
  const targetHeight = Math.round(naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { src: rawDataUrl, naturalWidth, naturalHeight };

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  return {
    src: canvas.toDataURL("image/jpeg", 0.92),
    naturalWidth: targetWidth,
    naturalHeight: targetHeight,
  };
}

export function ImageCanvas({
  label = "Перетягніть сюди фото з виконання роботи",
  height = 360,
  minHeight = 180,
  maxImages = 8,
}: {
  /** Підпис над блоком */
  label?: string;
  /** Висота порожнього блоку (зони, куди перетягують фото), px */
  height?: number;
  /** Мінімальна висота блоку, коли фото вже додано, px */
  minHeight?: number;
  /** Не використовується: блок сам росте під фото. Лишено для сумісності. */
  maxHeight?: number;
  /** Максимальна кількість фото в одному блоці */
  maxImages?: number;
}) {
  const [images, setImages] = useState<PlacedImage[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const placedCount = useRef(0);

  const addFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter((f) =>
        f.type.startsWith("image/"),
      );

      for (const file of files) {
        if (placedCount.current >= maxImages) break;
        try {
          const { src, naturalWidth, naturalHeight } =
            await fileToOptimizedImage(file);
          const aspect =
            naturalWidth && naturalHeight ? naturalWidth / naturalHeight : 4 / 3;
          placedCount.current += 1;
          setImages((prev) => [...prev, { id: nextId(), src, aspect }]);
        } catch {
          // ігноруємо файл, який браузер не зміг прочитати як зображення
        }
      }
    },
    [maxImages],
  );

  const handleDrop = useCallback(
    (e: ReactDragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);
      if (e.dataTransfer.files?.length) {
        void addFiles(e.dataTransfer.files);
      }
    },
    [addFiles],
  );

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
    placedCount.current = Math.max(0, placedCount.current - 1);
  };

  const moveImage = (index: number, delta: -1 | 1) => {
    setImages((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const isEmpty = images.length === 0;
  const controlBtn =
    "flex h-8 min-w-8 items-center justify-center rounded-full border border-border bg-background/90 px-2 text-sm font-semibold text-foreground shadow-md transition hover:border-ring disabled:opacity-40";

  return (
    <div className="flex flex-col gap-2" data-docx="photo" data-docx-label={label}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-foreground">{label}</span>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={images.length >= maxImages}
          className="pdf-hide rounded-full border border-input bg-background px-4 py-1.5 text-xs font-medium text-foreground transition hover:border-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Додати фото
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) void addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        style={{ minHeight: isEmpty ? height : minHeight }}
        className={`relative flex w-full flex-col gap-3 rounded-2xl border-2 border-dashed bg-card p-2 shadow-card transition-colors ${
          isDragOver ? "border-ring bg-accent/10" : "border-border"
        }`}
      >
        {isEmpty && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="pdf-hide absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-muted-foreground"
          >
            Перетягніть сюди фото або натисніть «Додати фото»
          </button>
        )}

        {images.map((img, index) => (
          <figure key={img.id} className="relative m-0 w-full">
            {/* Фото на всю ширину сторінки, висота — пропорційно */}
            <img
              src={img.src}
              draggable={false}
              style={{ aspectRatio: img.aspect }}
              className="block h-auto w-full select-none rounded-lg border border-border"
              alt={`Фото ${index + 1} з виконання роботи`}
            />
            <div className="pdf-hide absolute right-2 top-2 flex gap-1">
              <button
                type="button"
                onClick={() => moveImage(index, -1)}
                disabled={index === 0}
                className={controlBtn}
                aria-label="Перемістити фото вище"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => moveImage(index, 1)}
                disabled={index === images.length - 1}
                className={controlBtn}
                aria-label="Перемістити фото нижче"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => removeImage(img.id)}
                className={`${controlBtn} bg-destructive text-destructive-foreground`}
                aria-label="Видалити фото"
              >
                ×
              </button>
            </div>
          </figure>
        ))}
      </div>
    </div>
  );
}
