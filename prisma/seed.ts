
import "dotenv/config";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing from environment variables.");
}

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  console.log("Starting BrewBites product seed...");

  // 1. Create or update categories
  const categoryNames = [
    "Espresso",
    "Milk Coffee",
    "Cold Coffee",
    "Special",
    "Dessert",
  ];

  const categoryMap = new Map<string, string>();

  for (const name of categoryNames) {
    const slug = slugify(name);

    const category = await prisma.category.upsert({
      where: {
        slug,
      },
      update: {
        name,
        isActive: true,
      },
      create: {
        name,
        slug,
        description: `${name} collection at BrewBites.`,
        isActive: true,
      },
    });

    categoryMap.set(name, category.id);
  }

  console.log("Categories created or updated.");

  // 2. Product names
  const coffeeNames = [
    "Espresso",
    "Cappuccino",
    "Latte",
    "Americano",
    "Mocha",
    "Cold Brew",
    "Flat White",
    "Macchiato",
    "Irish Coffee",
    "Vanilla Latte",
    "Caramel Latte",
    "Hazelnut Coffee",
    "Chocolate Mocha",
    "Iced Latte",
    "Iced Mocha",
    "Affogato",
    "Cafe au Lait",
    "Cortado",
    "Black Coffee",
    "Brown Sugar Latte",
  ];

  // 3. Images confirmed in your public folder screenshot
  const images = [
    "/Cappuccino.jpg",
    "/coffee1.jpg",
    "/coffee3.jpg",
    "/coffee4.jpg",
    "/cold.png",
    "/cake.jpg",
  ];

  // 4. Assign categories
  function getCategory(index: number): string {
    if (index % 10 === 0) return "Dessert";
    if (index % 3 === 0) return "Cold Coffee";
    if (index % 3 === 1) return "Milk Coffee";
    if (index % 3 === 2) return "Espresso";

    return "Special";
  }

  // 5. Create or update 200 products
  let createdCount = 0;
  let updatedCount = 0;

  for (let index = 0; index < 200; index++) {
    const coffeeName = coffeeNames[index % coffeeNames.length];

    const productName = `${coffeeName} ${
      Math.floor(index / coffeeNames.length) + 1
    }`;

    const categoryName = getCategory(index);
    const categoryId = categoryMap.get(categoryName);

    if (!categoryId) {
      throw new Error(`Category not found: ${categoryName}`);
    }

    const productData = {
      name: productName,
      description: `Freshly prepared ${coffeeName.toLowerCase()} with rich coffee flavor.`,
      price: 120 + (index % 10) * 20,
      image: images[index % images.length],
      categoryId,
      stock: 50 + (index % 20) * 5,
      isAvailable: true,
    };

    // Product name is not unique in Prisma schema.
    // Therefore findFirst + update/create is used.
    const existingProduct = await prisma.product.findFirst({
      where: {
        name: productName,
      },
      select: {
        id: true,
      },
    });

    if (existingProduct) {
      await prisma.product.update({
        where: {
          id: existingProduct.id,
        },
        data: productData,
      });

      updatedCount++;
    } else {
      await prisma.product.create({
        data: productData,
      });

      createdCount++;
    }

    if ((index + 1) % 25 === 0) {
      console.log(`${index + 1}/200 products processed...`);
    }
  }

  console.log("--------------------------------");
  console.log("BrewBites seeding completed!");
  console.log(`Products created: ${createdCount}`);
  console.log(`Products updated: ${updatedCount}`);
  console.log("--------------------------------");
}

main()
  .catch((error) => {
    console.error("Product seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
