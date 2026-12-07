import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  bigint,
  jsonb,
  index,
  unique,
  check,
} from "drizzle-orm/pg-core";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    parentId: uuid("parent_id").references(
      (): AnyPgColumn => categories.id,
      { onDelete: "restrict" }
    ),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    imageUrl: text("image_url"),
    sortOrder: integer("sort_order").notNull().default(0),
    isPublished: boolean("is_published").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("categories_slug_key").on(table.slug),
    index("categories_parent_idx").on(table.parentId),
    check(
      "categories_name_check",
      sql`char_length(${table.name}) BETWEEN 1 AND 200`
    ),
    check(
      "categories_check",
      sql`${table.parentId} IS NULL OR ${table.parentId} <> ${table.id}`
    ),
  ]
);

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    slug: text("slug").notNull(),
    sku: text("sku"),
    name: text("name").notNull(),
    brand: text("brand"),
    description: text("description"),
    specs: jsonb("specs")
      .$type<Record<string, unknown>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    priceRial: bigint("price_rial", { mode: "number" }).notNull(),
    compareAtPriceRial: bigint("compare_at_price_rial", {
      mode: "number",
    }),
    stock: integer("stock").notNull().default(0),
    isPublished: boolean("is_published").notNull().default(false),
    isFeatured: boolean("is_featured").notNull().default(false),
    isBestSeller: boolean("is_best_seller").notNull().default(false),
    isNewArrival: boolean("is_new_arrival").notNull().default(false),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("products_slug_key").on(table.slug),
    unique("products_sku_key").on(table.sku),
    index("products_category_idx").on(table.categoryId),
    index("products_published_idx").on(table.isPublished),
    index("products_name_idx").on(table.name),
    index("products_storefront_order_idx").on(
      table.isPublished,
      table.displayOrder,
      table.createdAt.desc()
    ),
    check(
      "products_name_check",
      sql`char_length(${table.name}) BETWEEN 1 AND 300`
    ),
    check("products_price_rial_check", sql`${table.priceRial} >= 0`),
    check(
      "products_compare_at_price_rial_check",
      sql`${table.compareAtPriceRial} IS NULL OR ${table.compareAtPriceRial} >= 0`
    ),
    check("products_stock_check", sql`${table.stock} >= 0`),
  ]
);

export const productImages = pgTable(
  "product_images",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: text("alt"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("product_images_product_idx").on(table.productId),
  ]
);
