import { useRef, useState, type CSSProperties } from "react";
import {
  accents,
  backgrounds,
  designFont,
  designUrl,
  fonts,
  shapes,
  type DesignChoice,
} from "@/utils/design";
import { rgbArrayToCss } from "@/utils/color";
import { assetPath } from "@/utils/assetPath";
import styles from "./DesignStudio.module.css";

type Option = { name: string; style: CSSProperties; sample?: string };

const colorOptions = (colors: typeof accents): Record<string, Option> =>
  Object.fromEntries(
    Object.entries(colors).map(([id, color]) => [
      id,
      { name: color.name, style: { backgroundColor: rgbArrayToCss(color.rgb) } },
    ]),
  );

const groups = [
  {
    key: "font",
    label: "Шрифт",
    options: Object.fromEntries(
      Object.entries(fonts).map(([id, name]) => [
        id,
        { name, sample: "Аа", style: { fontFamily: designFont(name) } },
      ]),
    ),
  },
  { key: "accent", label: "Акцентный цвет", options: colorOptions(accents) },
  { key: "background", label: "Фон", options: colorOptions(backgrounds) },
  {
    key: "shape",
    label: "Форма кнопок",
    options: Object.fromEntries(
      Object.entries(shapes).map(([id, shape]) => [
        id,
        {
          name: shape.name,
          style: { backgroundColor: "#302f2d", borderRadius: shape.radius },
        },
      ]),
    ),
  },
] as const satisfies readonly {
  key: keyof DesignChoice;
  label: string;
  options: Record<string, Option>;
}[];

function Swatch({ option }: { option: Option }) {
  return (
    <span aria-hidden="true" className={styles.swatch} style={option.style}>
      {option.sample}
    </span>
  );
}

interface GalleryProps {
  choice: DesignChoice;
  onChange: (choice: DesignChoice) => void;
}

export function DesignGallery({ choice, onChange }: GalleryProps) {
  const [link, setLink] = useState("");
  const [status, setStatus] = useState("");
  const linkField = useRef<HTMLInputElement>(null);

  const select = (key: keyof DesignChoice, value: string) => {
    onChange({ ...choice, [key]: value });
    setLink("");
    setStatus("");
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setStatus("Ссылка скопирована");
    } catch {
      linkField.current?.select();
      setStatus("Ссылка выделена. Скопируйте её вручную.");
    }
  };

  return (
    <section className={styles.studio} aria-labelledby="gallery-title">
      <div className="container">
        <div className={styles.intro}>
          <div className={styles.brand}>
            <img
              src={assetPath("restaurant/assets/kinkali-logo.png")}
              alt=""
              width="42"
              height="42"
            />
            <p>Кинкали</p>
          </div>
          <h2 id="gallery-title">Конструктор дизайна меню</h2>
          <p>
            Выберите по одному варианту в каждом ряду. Оформление меню ниже обновится
            сразу.
          </p>
          <a href="#menu-section">Посмотреть меню</a>
        </div>
        <div className={styles.groups}>
          {groups.map(({ key, label, options }) => (
            <div key={key} role="group" aria-labelledby={`design-${key}`}>
              <h3 id={`design-${key}`}>{label}</h3>
              <div className={styles.options}>
                {Object.entries(options).map(([id, option]) => (
                  <button
                    className={styles.option}
                    type="button"
                    key={id}
                    aria-pressed={choice[key] === id}
                    onClick={() => select(key, id)}
                  >
                    <Swatch option={option} />
                    <span>{option.name}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primary}
            onClick={() => {
              setLink(designUrl(window.location.href, choice));
              setStatus("");
            }}
          >
            Подтвердить дизайн
          </button>
          {link ? (
            <div className={styles.share}>
              <label htmlFor="design-link">Ссылка на выбранный дизайн</label>
              <div className={styles.copyRow}>
                <input
                  id="design-link"
                  ref={linkField}
                  value={link}
                  readOnly
                  onFocus={(event) => event.target.select()}
                />
                <button type="button" className={styles.primary} onClick={copyLink}>
                  Скопировать ссылку
                </button>
              </div>
              <span role="status">{status}</span>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function DesignSummary({ choice }: { choice: DesignChoice }) {
  return (
    <main className={styles.summary}>
      <h1>Выбранный дизайн</h1>
      <dl>
        {groups.map(({ key, label, options }) => {
          const option = options[choice[key]];
          if (!option) return null;
          return (
            <div key={key}>
              <dt>{label}</dt>
              <dd>
                <Swatch option={option} />
                {option.name}
              </dd>
            </div>
          );
        })}
      </dl>
    </main>
  );
}
