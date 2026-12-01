import { useState } from "react";
import type { RestaurantInfo } from "@/schema/menuTypes";
import type { ResolvedTheme } from "@/utils/theme";
import { assetPath } from "@/utils/assetPath";
import styles from "./RestaurantHero.module.css";

interface RestaurantHeroProps {
  restaurant: RestaurantInfo;
  heroStyle: ResolvedTheme["heroStyle"];
}

export function RestaurantHero({ restaurant, heroStyle }: RestaurantHeroProps) {
  const [showCover, setShowCover] = useState(true);
  const banner = heroStyle === "banner";

  if (!banner && !restaurant.description) {
    return null;
  }

  return (
    <section className={styles.hero} aria-label="О ресторане">
      <div className="container">
        {banner && showCover ? (
          <div className={styles.coverWrap}>
            <img
              src={assetPath("restaurant/assets/cover.webp")}
              alt=""
              className={styles.cover}
              loading="eager"
              decoding="async"
              onError={() => setShowCover(false)}
            />
          </div>
        ) : null}
        <div className={styles.content}>
          {banner ? <h2 className={styles.title}>{restaurant.name}</h2> : null}
          {restaurant.description ? (
            <p className={styles.description}>{restaurant.description}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
