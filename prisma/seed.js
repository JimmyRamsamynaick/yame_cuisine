import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[àáâãäå]/g, "a")
    .replace(/[ç]/g, "c")
    .replace(/[èéêë]/g, "e")
    .replace(/[ìíîï]/g, "i")
    .replace(/[òóôõö]/g, "o")
    .replace(/[ùúûü]/g, "u")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function ensureAdmin() {
  const admins = [
    { email: "admin@atelier.local", pass: "admin123", name: "Admin" },
    { email: "testadmin@gmail.com", pass: "admintest", name: "Test Admin" },
  ];

  const bcrypt = await import("bcryptjs");

  for (const adm of admins) {
    const exists = await prisma.user.findUnique({ where: { email: adm.email } });
    if (!exists) {
      const hash = await bcrypt.hash(adm.pass, 10);
      await prisma.user.create({
        data: {
          email: adm.email,
          password: hash,
          name: adm.name,
          role: "ADMIN",
        },
      });
    }
  }
}

async function main() {
  await ensureAdmin();

  const categories = [
    { name: "Menus de saison" },
    { name: "Veggie d’atelier" },
    { name: "Brunch & douceurs" },
    { name: "Original" },
  ];
  const styles = [
    { name: "Quick & Easy" },
    { name: "Veggie" },
    { name: "Original" },
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: slugify(c.name) },
      update: {},
      create: { name: c.name, slug: slugify(c.name) },
    });
  }
  for (const t of styles) {
    await prisma.tag.upsert({
      where: { slug: slugify(t.name) },
      update: {},
      create: { name: t.name, slug: slugify(t.name) },
    });
  }

  const recipes = [
    { name: "Tacos boeuf", category: "Menus de saison", prep: 20, cook: 10, portions: 2, diff: "FACILE", tags: ["Quick & Easy"], short: "Tacos savoureux au boeuf épicé.", long: "Des tacos rapides garnis de boeuf épicé, salade croquante et crema citron vert." },
    { name: "Gnocchi burrata", category: "Menus de saison", prep: 15, cook: 15, portions: 2, diff: "INTERMEDIAIRE", tags: ["Original"], short: "Gnocchi croustillants, burrata & tomates.", long: "Gnocchi poêlés croustillants servis avec une burrata crémeuse et tomates confites." },
    { name: "Pain perdu brioche", category: "Brunch & douceurs", prep: 10, cook: 10, portions: 2, diff: "FACILE", tags: ["Brunch", "Quick & Easy"], short: "Brioche dorée, crème vanille.", long: "Brioche moelleuse trempée et dorée, servie avec agrumes rôtis et crème vanille." },
    { name: "Curry végétarien", category: "Veggie d’atelier", prep: 20, cook: 25, portions: 2, diff: "INTERMEDIAIRE", tags: ["Veggie"], short: "Curry parfumé aux légumes.", long: "Légumes mijotés dans une sauce coco-curry parfumée, servi avec riz." },
    { name: "Risotto champignons", category: "Original", prep: 15, cook: 25, portions: 2, diff: "INTERMEDIAIRE", tags: ["Original"], short: "Risotto crémeux aux champignons.", long: "Arborio cuit au bouillon avec champignons poêlés, parmesan et beurre." },
    { name: "Ramen poulet", category: "Original", prep: 20, cook: 30, portions: 2, diff: "INTERMEDIAIRE", tags: ["Original"], short: "Ramen maison au poulet.", long: "Bouillon savoureux, nouilles ramen, poulet tendre et légumes croquants." },
    { name: "Pancakes", category: "Brunch & douceurs", prep: 10, cook: 10, portions: 2, diff: "FACILE", tags: ["Brunch", "Quick & Easy"], short: "Pancakes moelleux.", long: "Pancakes légers et dorés, servis avec sirop d’érable et fruits." },
    { name: "Salade quinoa", category: "Veggie d’atelier", prep: 15, cook: 5, portions: 2, diff: "FACILE", tags: ["Veggie", "Quick & Easy"], short: "Salade fraîche au quinoa.", long: "Quinoa, légumes, herbes et vinaigrette citronnée." },
    { name: "Burger veggie", category: "Veggie d’atelier", prep: 20, cook: 12, portions: 2, diff: "INTERMEDIAIRE", tags: ["Veggie"], short: "Burger végétarien gourmand.", long: "Galette de légumineuses, fromage, condiments, pain brioché." },
    { name: "Lasagnes maison", category: "Original", prep: 30, cook: 40, portions: 4, diff: "DIFFICILE", tags: ["Original"], short: "Lasagnes classiques.", long: "Pâtes, bolognaise, béchamel et fromage gratiné, cuites au four." },
  ];

  for (const r of recipes) {
    const category = await prisma.category.findUnique({ where: { slug: slugify(r.category) } });
    const slug = slugify(r.name);
    const created = await prisma.recipe.upsert({
      where: { slug },
      update: {},
      create: {
        name: r.name,
        slug,
        shortDesc: r.short,
        longDesc: r.long,
        prepTimeMin: r.prep,
        cookTimeMin: r.cook,
        portions: r.portions,
        difficulty: r.diff,
        categoryId: category.id,

        imageUrl: null,
      },
    });
    await prisma.ingredient.deleteMany({ where: { recipeId: created.id } });
    await prisma.instructionStep.deleteMany({ where: { recipeId: created.id } });
    const baseIngredients = [
      "200g farine",
      "2 oeufs",
      "100ml lait",
    ];
    for (const text of baseIngredients) {
      await prisma.ingredient.create({ data: { text, recipeId: created.id } });
    }
    const baseSteps = [
      "Préchauffer le four",
      "Mélanger les ingrédients",
      "Cuire 20 minutes",
    ];
    for (let i = 0; i < baseSteps.length; i++) {
      await prisma.instructionStep.create({
        data: { order: i + 1, text: baseSteps[i], recipeId: created.id },
      });
    }
    await prisma.nutrition.upsert({
      where: { recipeId: created.id },
      update: {
        calories: 450,
        proteins: 20,
        carbs: 55,
        fats: 15,
        fibers: 6,
      },
      create: {
        recipeId: created.id,
        calories: 450,
        proteins: 20,
        carbs: 55,
        fats: 15,
        fibers: 6,
      },
    });
    for (const t of r.tags) {
      const tag = await prisma.tag.findUnique({ where: { slug: slugify(t) } });
      if (tag) {
        await prisma.recipeTag.upsert({
          where: { recipeId_tagId: { recipeId: created.id, tagId: tag.id } },
          update: {},
          create: { recipeId: created.id, tagId: tag.id },
        });
      }
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Seed terminé");
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
