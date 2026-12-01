import { useState } from "react";
import type { FeaturesConfig, MenuItem, RestaurantInfo } from "@/schema/menuTypes";
import type { ResolvedTheme } from "@/utils/theme";
import { dishImagePath, placeholderImagePath } from "@/utils/assetPath";
import { formatPrice } from "@/utils/formatters";
import { SpiceIndicator } from "./SpiceIndicator";
import styles from "./MenuCard.module.css";

interface MenuCardProps {
  item: MenuItem;
  restaurant: RestaurantInfo;
  features: FeaturesConfig;
  theme: ResolvedTheme;
  layout: "grid" | "list";
  onOpen?: (item: MenuItem) => void;
}

export function MenuCard({
  item,
  restaurant,
  features,
  theme,
  layout,
  onOpen,
}: MenuCardProps) {
  const [usePlaceholder, setUsePlaceholder] = useState(!item.hasImage);
  const [showImage, setShowImage] = useState(true);
  const imageSrc = usePlaceholder ? placeholderImagePath() : dishImagePath(item.id);
  const displayImage =
    showImage &&
    layout === "grid" &&
    theme.dishPhotos !== "hidden" &&
    (!usePlaceholder || theme.dishPhotos === "placeholder");

  const handleImageError = () => {
    if (!usePlaceholder) {
      setUsePlaceholder(true);
      return;
    }

    setShowImage(false);
  };

  const content = (
    <>
      {displayImage ? (
        <div className={styles.imageWrap}>
          <img
            src={imageSrc}
            alt={item.name}
            className={`${styles.image} ${theme.imageStyle === "contain" ? styles.imageContain : ""}`}
            loading="lazy"
            decoding="async"
            onError={handleImageError}
          />
        </div>
      ) : null}
      <div className={styles.body}>
        <h3 className={styles.title}>{item.name}</h3>
        {!item.available ? (
          <span className={styles.unavailableBadge}>Нет в наличии</span>
        ) : null}
        {features.showDescriptions && item.description ? (
          <p className={styles.description}>{item.description}</p>
        ) : null}
        <div className={styles.meta}>
          {features.showWeights && item.weight ? (
            <span className={styles.weight}>{item.weight}</span>
          ) : null}
          {features.showSpiceLevel ? <SpiceIndicator level={item.spiceLevel} /> : null}
          {features.showLabels
            ? item.labels.map((label) => (
                <span key={label} className={styles.label}>
                  {label}
                </span>
              ))
            : null}
        </div>
        <div className={styles.priceBlock}>
          <span className={styles.price}>
            {formatPrice(item.price, restaurant.currency, restaurant.locale)}
          </span>
          {item.oldPrice ? (
            <span className={styles.oldPrice}>
              {formatPrice(item.oldPrice, restaurant.currency, restaurant.locale)}
            </span>
          ) : null}
        </div>
      </div>
    </>
  );

  if (features.dishModal && onOpen) {
    return (
      <button
        type="button"
        data-layout={layout}
        className={`${styles.card} ${styles.cardHasModal} ${!item.available ? styles.cardUnavailable : ""}`}
        onClick={() => onOpen(item)}
        aria-label={`Подробнее о блюде ${item.name}`}
      >
        {content}
      </button>
    );
  }

  return (
    <article
      data-layout={layout}
      className={`${styles.card} ${!item.available ? styles.cardUnavailable : ""}`}
    >
      {content}
    </article>
  );
}
