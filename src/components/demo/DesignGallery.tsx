import type { ThemePreset } from "@/schema/menuTypes";
import { rgbArrayToCss } from "@/utils/color";
import { resolveTheme } from "@/utils/theme";
import styles from "./DesignGallery.module.css";

const designs = [
  { id: "classic", name: "Классика", use: "Чёрно-белый" },
  { id: "minimal", name: "Минимал", use: "Кофейня · бистро" },
  { id: "editorial", name: "Эдиториал", use: "Ресторан · отель" },
  { id: "warm", name: "Тёплый", use: "Пекарня · кафе" },
  { id: "bold", name: "Акцентный", use: "Гриль · пиццерия" },
  { id: "night", name: "Вечерний", use: "Бар · лаунж" },
  { id: "fresh", name: "Свежий", use: "Боулы · завтраки" },
] as const satisfies readonly { id: ThemePreset; name: string; use: string }[];

interface DesignGalleryProps {
  activePreset: ThemePreset;
  onSelect: (preset: ThemePreset) => void;
}

export function DesignGallery({ activePreset, onSelect }: DesignGalleryProps) {
  return (
    <section className={styles.gallery} aria-labelledby="gallery-title">
      <div className="container">
        <div className={styles.intro}>
          <div>
            <p className={styles.brand}>MeMenu</p>
            <h2 className={styles.title} id="gallery-title">
              Галерея дизайнов
            </h2>
          </div>
          <p className={styles.description}>
            Выберите стиль и посмотрите, как изменится меню ниже.
          </p>
        </div>
        <div className={styles.designs} role="group" aria-label="Стиль меню">
          {designs.map(({ id, name, use }) => {
            const theme = resolveTheme({ preset: id });
            return (
              <button
                type="button"
                key={id}
                className={styles.design}
                aria-pressed={activePreset === id}
                onClick={() => onSelect(id)}
              >
                <span
                  className={styles.swatch}
                  style={{ backgroundColor: rgbArrayToCss(theme.background) }}
                  aria-hidden="true"
                >
                  <span style={{ backgroundColor: rgbArrayToCss(theme.accent) }} />
                </span>
                <span className={styles.name}>{name}</span>
                <span className={styles.use}>{use}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
