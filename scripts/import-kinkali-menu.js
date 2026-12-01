import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const source = path.resolve(process.argv[2] ?? "");
const target = path.resolve("public/restaurant");
const assets = path.join(target, "assets");
const categories = [
  ["salads", "Салаты"],
  ["hot-starters", "Горячие закуски"],
  ["cold-starters", "Холодные закуски"],
  ["soups", "Супы"],
  ["signature", 'Фирменные "Кинкали"'],
  ["khinkali", "Хинкали"],
  ["bakery", "Выпечка"],
  ["grill", "Блюда на гриле"],
  ["mains", "Горячие блюда"],
  ["sides", "Гарниры"],
  ["sauces", "Соусы"],
  ["desserts", "Десерты"],
  ["hot-drinks", "Горячие напитки"],
  ["soft-drinks", "Безалкогольные напитки"],
];

const photoIds = new Set(await fs.readdir(path.join(source, "id21")));
const menuCategories = [];
for (const [id, name] of categories) {
  const folder = path.join(source, "Menu12", name);
  const ids = (await fs.readdir(folder))
    .filter((id) => /^\d+$/.test(id))
    .sort((a, b) => a - b);
  const items = [];
  for (const dishId of ids) {
    const raw = await fs.readFile(path.join(folder, dishId, "1.txt"), "utf8");
    const [priceLine, dishName, description, spice] = raw
      .trim()
      .split(/\r?\n/)
      .map((line) => line.trim());
    const price = Number.parseInt(priceLine, 10);
    if (!dishName || !Number.isInteger(price))
      throw new Error(`Invalid menu item ${dishId}`);
    const imageName = `${dishId}.jpg`;
    const hasImage = photoIds.has(imageName);
    if (hasImage) {
      await sharp(path.join(source, "id21", imageName))
        .rotate()
        .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 87 })
        .toFile(path.join(assets, "dishes", `${dishId}.webp`));
    }
    items.push({
      id: Number(dishId),
      name: dishName,
      description,
      price,
      spiceLevel: /^[1-3]$/.test(spice) ? Number(spice) : 0,
      hasImage,
    });
  }
  menuCategories.push({ id, name, items });
}

for (const [filename, dest] of [
  ["Меню ресторана Кинкали.pdf", "menu.pdf"],
  ["Фуршетное меню горячее.docx", "buffet.docx"],
]) {
  await fs.copyFile(
    path.join(source, "brandbook", filename),
    path.join(assets, "documents", dest),
  );
}
await sharp(path.join(source, "brandbook", "interior", "fresco-hall.webp"))
  .rotate()
  .resize({ width: 2000, withoutEnlargement: true })
  .webp({ quality: 86 })
  .toFile(path.join(assets, "cover.webp"));
await fs.copyFile(
  path.join(source, "brandbook", "аватар.png"),
  path.join(assets, "kinkali-logo.png"),
);

const menuPath = path.join(target, "menu.json");
const menu = JSON.parse(await fs.readFile(menuPath, "utf8"));
menu.restaurant = {
  name: "Кинкали",
  shortDescription: "Ресторан грузинской кухни",
  description:
    "Подлинная грузинская кухня, домашнее тепло и гостеприимство в каждом блюде.",
  currency: "RUB",
  locale: "ru-RU",
  timeZone: "Asia/Yekaterinburg",
};
menu.theme = { preset: "editorial", menuLayout: "auto" };
menu.features.downloadableMenu = true;
menu.seo.title = "Кинкали — конструктор дизайна меню";
menu.seo.description = "Дизайн меню ресторана «Кинкали».";
menu.categories = menuCategories;
menu.downloads = [
  {
    id: "menu",
    title: "Меню ресторана «Кинкали»",
    file: "restaurant/assets/documents/menu.pdf",
  },
  {
    id: "buffet",
    title: "Фуршетное меню",
    file: "restaurant/assets/documents/buffet.docx",
  },
];
await fs.writeFile(menuPath, `${JSON.stringify(menu, null, 2)}\n`);
console.log(
  `${menuCategories.length} categories, ${menuCategories.flatMap((category) => category.items).length} items`,
);
