import { useEffect, useMemo, useState } from "react";
import type { FlatMenuItem, MenuCategory, MenuItem } from "@/schema/menuTypes";
import { DesignGallery, DesignSummary } from "@/components/demo/DesignStudio";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { CookieNotice } from "@/components/legal/CookieNotice";
import { CategoryNavigation } from "@/components/menu/CategoryNavigation";
import { MenuGrid } from "@/components/menu/MenuGrid";
import { MenuItemModal } from "@/components/menu/MenuItemModal";
import { SearchBar } from "@/components/menu/SearchBar";
import { Contacts } from "@/components/restaurant/Contacts";
import { MenuDownloads } from "@/components/restaurant/MenuDownloads";
import { RestaurantHero } from "@/components/restaurant/RestaurantHero";
import { ErrorScreen } from "@/components/ui/ErrorScreen";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { useActiveCategory } from "@/hooks/useActiveCategory";
import { useMenu } from "@/hooks/useMenu";
import { useSearch } from "@/hooks/useSearch";
import {
  filterCategoriesWithItems,
  flattenMenu,
  groupSearchResultsByCategory,
} from "@/services/menuService";
import { applyThemeVariables } from "@/utils/color";
import { resolveMenuLayout, resolveTheme } from "@/utils/theme";
import {
  accents,
  backgrounds,
  defaultDesign,
  designFont,
  fonts,
  readSharedDesign,
  shapes,
} from "@/utils/design";

export default function App() {
  const sharedDesign = readSharedDesign(new URLSearchParams(window.location.search));
  return sharedDesign ? <DesignSummary choice={sharedDesign} /> : <MenuPreview />;
}

function MenuPreview() {
  const { menu, error, loading } = useMenu();
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [choice, setChoice] = useState(defaultDesign);
  const galleryEnabled = menu?.features.designGallery;
  const theme = useMemo(() => {
    if (!menu) {
      return null;
    }

    return resolveTheme(
      galleryEnabled
        ? {
            ...menu.theme,
            accent: accents[choice.accent]?.rgb ?? accents.ink!.rgb,
            background: backgrounds[choice.background]?.rgb ?? backgrounds.linen!.rgb,
          }
        : menu.theme,
    );
  }, [menu, galleryEnabled, choice]);

  useEffect(() => {
    if (!menu || !theme) {
      return;
    }

    applyThemeVariables(theme.accent, theme.background, theme.cardStyle);
    document.documentElement.dataset.typography = theme.typography;
    if (galleryEnabled) {
      const style = document.documentElement.style;
      style.setProperty("--font-sans", designFont(fonts[choice.font]));
      style.setProperty("--font-heading", designFont(fonts[choice.font]));
      style.setProperty("--radius-button", shapes[choice.shape].radius);
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", `rgb(${theme.accent.join(", ")})`);

    const seoTitle = menu.seo.title ?? menu.restaurant.name;
    const seoDescription =
      menu.seo.description ??
      menu.restaurant.shortDescription ??
      menu.restaurant.description ??
      "QR menu";

    document.title = seoTitle;

    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.setAttribute("name", "description");
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute("content", seoDescription);

    if (!menu.seo.index) {
      let robots = document.querySelector('meta[name="robots"]');
      if (!robots) {
        robots = document.createElement("meta");
        robots.setAttribute("name", "robots");
        document.head.appendChild(robots);
      }
      robots.setAttribute("content", "noindex, nofollow");
    }
  }, [menu, theme, galleryEnabled, choice]);

  const visibleCategories = useMemo(() => {
    if (!menu) {
      return [];
    }
    return filterCategoriesWithItems(
      menu.categories,
      menu.features.showUnavailableItems,
    );
  }, [menu]);

  const flatItems = useMemo(() => flattenMenu(visibleCategories), [visibleCategories]);

  const { query, setQuery, results, isSearching } = useSearch(flatItems);

  const displayedCategories = useMemo(() => {
    if (!theme || !isSearching) {
      return visibleCategories;
    }

    const grouped = groupSearchResultsByCategory(results);
    const ordered: MenuCategory[] = [];

    for (const category of visibleCategories) {
      const group = grouped.get(category.id);
      if (group && group.items.length > 0) {
        ordered.push({
          ...category,
          menuLayout: resolveMenuLayout(category, theme),
          items: group.items,
        });
      }
    }

    return ordered;
  }, [theme, isSearching, results, visibleCategories]);

  const categoryIds = visibleCategories.map((category) => category.id);
  const { activeCategoryId, scrollToCategory } = useActiveCategory({
    categoryIds,
    enabled: Boolean(menu?.features.categoryNavigation) && !isSearching,
  });

  const handleOpenItem = (item: FlatMenuItem) => {
    if (!menu?.features.dishModal) {
      return;
    }
    setSelectedItem(item);
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (error || !menu || !theme) {
    return <ErrorScreen message={error ?? "Menu data is unavailable"} />;
  }

  return (
    <>
      {galleryEnabled ? <DesignGallery choice={choice} onChange={setChoice} /> : null}
      <Header restaurant={menu.restaurant} />
      <main>
        <RestaurantHero restaurant={menu.restaurant} heroStyle={theme.heroStyle} />
        {menu.features.downloadableMenu ? (
          <MenuDownloads downloads={menu.downloads} />
        ) : null}
        <section id="menu-section" className="section" aria-label="Меню">
          <div className="container">
            {menu.features.search ? (
              <div style={{ marginBottom: "1rem" }}>
                <SearchBar value={query} onChange={setQuery} />
              </div>
            ) : null}
          </div>
          {menu.features.categoryNavigation && !isSearching ? (
            <CategoryNavigation
              categories={visibleCategories}
              activeCategoryId={activeCategoryId}
              onSelect={scrollToCategory}
            />
          ) : null}
          <div className="container">
            <MenuGrid
              categories={displayedCategories}
              restaurant={menu.restaurant}
              features={menu.features}
              theme={theme}
              onOpenItem={menu.features.dishModal ? handleOpenItem : undefined}
            />
          </div>
        </section>
        {menu.features.contacts ? <Contacts restaurant={menu.restaurant} /> : null}
      </main>
      <Footer restaurant={menu.restaurant} legal={menu.legal} />
      <CookieNotice legal={menu.legal} />
      <MobileActionBar showContacts={menu.features.contacts} />
      {menu.features.dishModal ? (
        <MenuItemModal
          key={selectedItem?.id ?? "closed"}
          item={selectedItem}
          restaurant={menu.restaurant}
          features={menu.features}
          theme={theme}
          onClose={() => setSelectedItem(null)}
        />
      ) : null}
    </>
  );
}
