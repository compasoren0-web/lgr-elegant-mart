
import {
  pgEnum,
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
  integer,
  bigint,
  smallint,
  jsonb,
  uniqueIndex,
  index,
  check,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

import { sql } from "drizzle-orm";

// =====================================================
// ENUMS
// =====================================================

export const appRoleEnum = pgEnum("app_role", [
  "owner",
  "admin",
  "customer",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending_payment",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "created",
  "pending",
  "verified",
  "failed",
  "cancelled",
  "needs_review",
]);

// =====================================================
// APP USERS
// سیستم کاربران مستقل از Supabase
// =====================================================

export const appUsers = pgTable(
  "app_users",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    email: text("email").notNull(),

    passwordHash: text("password_hash").notNull(),

    emailVerified: boolean("email_verified")
      .notNull()
      .default(false),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("app_users_email_unique")
      .on(sql`lower(${table.email})`),
  ],
);

// =====================================================
// AUTH SESSIONS
// فقط هش توکن در دیتابیس ذخیره می‌شود.
// =====================================================

export const authSessions = pgTable(
  "auth_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => appUsers.id, {
        onDelete: "cascade",
      }),

    tokenHash: text("token_hash").notNull(),

    expiresAt: timestamp("expires_at", {
      withTimezone: true,
    }).notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),

    lastUsedAt: timestamp("last_used_at", {
      withTimezone: true,
    }),

    revokedAt: timestamp("revoked_at", {
      withTimezone: true,
    }),
  },
  (table) => [
    uniqueIndex("auth_sessions_token_hash_unique")
      .on(table.tokenHash),

    index("auth_sessions_user_id_idx")
      .on(table.userId),

    index("auth_sessions_expires_at_idx")
      .on(table.expiresAt),
  ],
);

// =====================================================
// USER ROLES
// =====================================================

export const userRoles = pgTable(
  "user_roles",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => appUsers.id, {
        onDelete: "cascade",
      }),

    role: appRoleEnum("role").notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("user_roles_user_role_unique")
      .on(table.userId, table.role),

    // حداکثر یک مالک برای فروشگاه
    uniqueIndex("user_roles_single_owner_unique")
      .on(table.role)
      .where(sql`${table.role} = 'owner'`),
  ],
);

// =====================================================
// PROFILES
// =====================================================

export const profiles = pgTable(
  "profiles",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => appUsers.id, {
        onDelete: "cascade",
      }),

    displayName: text("display_name"),

    phone: text("phone"),

    phoneVerified: boolean("phone_verified")
      .notNull()
      .default(false),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
);

// =====================================================
// CATEGORIES
// =====================================================

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    parentId: uuid("parent_id").references(
      (): AnyPgColumn => categories.id,
      {
        onDelete: "restrict",
      },
    ),

    name: text("name").notNull(),

    slug: text("slug").notNull(),

    imageUrl: text("image_url"),

    sortOrder: integer("sort_order")
      .notNull()
      .default(0),

    isPublished: boolean("is_published")
      .notNull()
      .default(false),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("categories_slug_unique")
      .on(table.slug),

    index("categories_parent_id_idx")
      .on(table.parentId),

    check(
      "categories_check",
      sql`${table.parentId} IS NULL OR ${table.parentId} <> ${table.id}`,
    ),

    check(
      "categories_name_check",
      sql`char_length(${table.name}) >= 1 AND char_length(${table.name}) <= 200`,
    ),
  ],
);

// =====================================================
// PRODUCTS
// =====================================================

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, {
        onDelete: "restrict",
      }),

    slug: text("slug").notNull(),

    // SKU در دیتابیس مبدأ nullable است.
    sku: text("sku"),

    name: text("name").notNull(),

    brand: text("brand"),

    description: text("description"),

    specs: jsonb("specs")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),

    priceRial: bigint("price_rial", {
      mode: "number",
    }).notNull(),

    compareAtPriceRial: bigint("compare_at_price_rial", {
      mode: "number",
    }),

    stock: integer("stock")
      .notNull()
      .default(0),

    isPublished: boolean("is_published")
      .notNull()
      .default(false),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).notNull().defaultNow(),

    isFeatured: boolean("is_featured")
      .notNull()
      .default(false),

    isBestSeller: boolean("is_best_seller")
      .notNull()
      .default(false),

    isNewArrival: boolean("is_new_arrival")
      .notNull()
      .default(false),

    displayOrder: integer("display_order")
      .notNull()
      .default(0),
  },
  (table) => [
    uniqueIndex("products_slug_unique")
      .on(table.slug),

    uniqueIndex("products_sku_unique")
      .on(table.sku),

    index("products_category_id_idx")
      .on(table.categoryId),

    index("products_published_idx")
      .on(table.isPublished, table.displayOrder),

    check(
      "products_name_check",
      sql`char_length(${table.name}) >= 1 AND char_length(${table.name}) <= 300`,
    ),

    check(
      "products_price_rial_check",
      sql`${table.priceRial} >= 0`,
    ),

    check(
      "products_compare_at_price_rial_check",
      sql`${table.compareAtPriceRial} IS NULL OR ${table.compareAtPriceRial} >= 0`,
    ),

    check(
      "products_stock_check",
      sql`${table.stock} >= 0`,
    ),
  ],
);

// =====================================================
// PRODUCT IMAGES
// =====================================================

export const productImages = pgTable(
  "product_images",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, {
        onDelete: "cascade",
      }),

    url: text("url").notNull(),

    alt: text("alt"),

    sortOrder: integer("sort_order")
      .notNull()
      .default(0),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index("product_images_sort_order_idx")
      .on(table.productId, table.sortOrder),
  ],
);

// =====================================================
// ADDRESSES
// =====================================================

export const addresses = pgTable(
  "addresses",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.userId, {
        onDelete: "cascade",
      }),

    label: text("label"),

    recipientName: text("recipient_name").notNull(),

    phone: text("phone").notNull(),

    province: text("province").notNull(),

    city: text("city").notNull(),

    addressLine: text("address_line").notNull(),

    postalCode: text("postal_code"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index("addresses_user_id_idx")
      .on(table.userId),

    check(
      "addresses_address_line_check",
      sql`char_length(${table.addressLine}) >= 1 AND char_length(${table.addressLine}) <= 500`,
    ),

    check(
      "addresses_phone_check",
      sql`char_length(${table.phone}) >= 5 AND char_length(${table.phone}) <= 20`,
    ),

    check(
      "addresses_postal_code_check",
      sql`${table.postalCode} IS NULL OR ${table.postalCode} ~ '^[0-9]{10}$'`,
    ),

    check(
      "addresses_recipient_name_check",
      sql`char_length(${table.recipientName}) >= 1 AND char_length(${table.recipientName}) <= 120`,
    ),
  ],
);

// =====================================================
// CARTS
// =====================================================

export const carts = pgTable(
  "carts",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.userId, {
        onDelete: "cascade",
      }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("carts_user_id_unique")
      .on(table.userId),
  ],
);

// =====================================================
// CART ITEMS
// =====================================================

export const cartItems = pgTable(
  "cart_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    cartId: uuid("cart_id")
      .notNull()
      .references(() => carts.id, {
        onDelete: "cascade",
      }),

    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, {
        onDelete: "cascade",
      }),

    quantity: integer("quantity").notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("cart_items_cart_product_unique")
      .on(table.cartId, table.productId),

    check(
      "cart_items_quantity_check",
      sql`${table.quantity} > 0 AND ${table.quantity} <= 999`,
    ),
  ],
);

// =====================================================
// ORDERS
// =====================================================

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    orderNumber: text("order_number").notNull(),

    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.userId, {
        onDelete: "restrict",
      }),

    status: orderStatusEnum("status")
      .notNull()
      .default("pending_payment"),

    paymentStatus: paymentStatusEnum("payment_status")
      .notNull()
      .default("created"),

    subtotalRial: bigint("subtotal_rial", {
      mode: "number",
    }).notNull(),

    discountRial: bigint("discount_rial", {
      mode: "number",
    })
      .notNull()
      .default(0),

    shippingRial: bigint("shipping_rial", {
      mode: "number",
    })
      .notNull()
      .default(0),

    totalRial: bigint("total_rial", {
      mode: "number",
    }).notNull(),

    shippingAddress: jsonb("shipping_address")
      .$type<Record<string, unknown>>()
      .notNull(),

    idempotencyKey: text("idempotency_key"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).notNull().defaultNow(),

    orderChannel: text("order_channel")
      .notNull()
      .default("online"),

    customerEmail: text("customer_email"),
  },
  (table) => [
    uniqueIndex("orders_number_unique")
      .on(table.orderNumber),

    uniqueIndex("orders_idempotency_key_unique")
      .on(table.idempotencyKey),

    index("orders_user_id_idx")
      .on(table.userId),

    index("orders_created_at_idx")
      .on(table.createdAt),

    index("orders_channel_created_idx")
      .on(table.orderChannel, table.createdAt),

    check(
      "orders_discount_rial_check",
      sql`${table.discountRial} >= 0`,
    ),

    check(
      "orders_order_channel_check",
      sql`${table.orderChannel} IN ('online', 'contact')`,
    ),

    check(
      "orders_shipping_rial_check",
      sql`${table.shippingRial} >= 0`,
    ),

    check(
      "orders_subtotal_rial_check",
      sql`${table.subtotalRial} >= 0`,
    ),

    check(
      "orders_total_rial_check",
      sql`${table.totalRial} >= 0`,
    ),
  ],
);

// =====================================================
// ORDER ITEMS
// =====================================================

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, {
        onDelete: "cascade",
      }),

    productId: uuid("product_id").references(
      () => products.id,
      {
        onDelete: "set null",
      },
    ),

    productName: text("product_name").notNull(),

    productSku: text("product_sku"),

    unitPriceRial: bigint("unit_price_rial", {
      mode: "number",
    }).notNull(),

    quantity: integer("quantity").notNull(),

    lineTotalRial: bigint("line_total_rial", {
      mode: "number",
    }).notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index("order_items_order_id_idx")
      .on(table.orderId),

    check(
      "order_items_line_total_rial_check",
      sql`${table.lineTotalRial} >= 0`,
    ),

    check(
      "order_items_quantity_check",
      sql`${table.quantity} > 0`,
    ),

    check(
      "order_items_unit_price_rial_check",
      sql`${table.unitPriceRial} >= 0`,
    ),
  ],
);

// =====================================================
// PAYMENTS
// =====================================================

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, {
        onDelete: "restrict",
      }),

    provider: text("provider")
      .notNull()
      .default("zarinpal"),

    amountRial: bigint("amount_rial", {
      mode: "number",
    }).notNull(),

    authority: text("authority"),

    refId: text("ref_id"),

    status: paymentStatusEnum("status")
      .notNull()
      .default("created"),

    responseCode: integer("response_code"),

    attempts: integer("attempts")
      .notNull()
      .default(0),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("payments_authority_unique")
      .on(table.authority),

    index("payments_order_id_idx")
      .on(table.orderId),

    check(
      "payments_amount_rial_check",
      sql`${table.amountRial} > 0`,
    ),

    check(
      "payments_attempts_check",
      sql`${table.attempts} >= 0`,
    ),
  ],
);

// =====================================================
// ORDER STATUS HISTORY
// =====================================================

export const orderStatusHistory = pgTable(
  "order_status_history",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, {
        onDelete: "cascade",
      }),

    fromStatus: orderStatusEnum("from_status"),

    toStatus: orderStatusEnum("to_status").notNull(),

    // در دیتابیس مبدأ این ستون FK ندارد.
    changedBy: uuid("changed_by"),

    note: text("note"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index("order_status_history_order_id_idx")
      .on(table.orderId),
  ],
);

// =====================================================
// SHIPMENTS
// =====================================================

export const shipments = pgTable(
  "shipments",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, {
        onDelete: "cascade",
      }),

    carrier: text("carrier").notNull(),

    trackingCode: text("tracking_code"),

    status: text("status")
      .notNull()
      .default("preparing"),

    shippedAt: timestamp("shipped_at", {
      withTimezone: true,
    }),

    deliveredAt: timestamp("delivered_at", {
      withTimezone: true,
    }),

    note: text("note"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("shipments_order_id_unique")
      .on(table.orderId),

    check(
      "shipments_status_check",
      sql`${table.status} IN ('preparing', 'shipped', 'delivered', 'returned')`,
    ),
  ],
);

// =====================================================
// INVENTORY MOVEMENTS
// =====================================================

export const inventoryMovements = pgTable(
  "inventory_movements",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, {
        onDelete: "restrict",
      }),

    changeQuantity: integer("change_quantity").notNull(),

    previousStock: integer("previous_stock").notNull(),

    newStock: integer("new_stock").notNull(),

    reason: text("reason").notNull(),

    reference: text("reference"),

    // در دیتابیس مبدأ این ستون FK ندارد.
    createdBy: uuid("created_by"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index("inventory_movements_product_id_idx")
      .on(table.productId),

    index("inventory_movements_created_at_idx")
      .on(table.createdAt),

    check(
      "inventory_movements_change_quantity_check",
      sql`${table.changeQuantity} <> 0`,
    ),

    check(
      "inventory_movements_new_stock_check",
      sql`${table.newStock} >= 0`,
    ),

    check(
      "inventory_movements_previous_stock_check",
      sql`${table.previousStock} >= 0`,
    ),

    check(
      "inventory_movements_reason_check",
      sql`char_length(${table.reason}) >= 2 AND char_length(${table.reason}) <= 300`,
    ),
  ],
);

// =====================================================
// STORE SETTINGS
// =====================================================

export const storeSettings = pgTable(
  "store_settings",
  {
    // شناسه در دیتابیس مبدأ default ندارد.
    id: smallint("id").primaryKey(),

    settings: jsonb("settings")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),

    // در دیتابیس مبدأ این ستون FK ندارد.
    updatedBy: uuid("updated_by"),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    check(
      "store_settings_id_check",
      sql`${table.id} = 1`,
    ),
  ],
);

// =====================================================
// CUSTOM REQUESTS
// =====================================================

export const customRequests = pgTable(
  "custom_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    // در دیتابیس مبدأ nullable است.
    referenceCode: text("reference_code"),

    customerName: text("customer_name").notNull(),

    phone: text("phone").notNull(),

    productTitle: text("product_title").notNull(),

    description: text("description")
      .notNull()
      .default(""),

    budgetRial: bigint("budget_rial", {
      mode: "number",
    }),

    status: text("status")
      .notNull()
      .default("new"),

    adminNote: text("admin_note"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("custom_requests_reference_code_unique")
      .on(table.referenceCode),

    index("custom_requests_created_at_idx")
      .on(table.createdAt),

    check(
      "custom_requests_budget_rial_check",
      sql`${table.budgetRial} IS NULL OR ${table.budgetRial} >= 0`,
    ),

    check(
      "custom_requests_customer_name_check",
      sql`char_length(${table.customerName}) >= 2 AND char_length(${table.customerName}) <= 120`,
    ),

    check(
      "custom_requests_phone_check",
      sql`char_length(${table.phone}) >= 5 AND char_length(${table.phone}) <= 30`,
    ),

    check(
      "custom_requests_product_title_check",
      sql`char_length(${table.productTitle}) >= 2 AND char_length(${table.productTitle}) <= 300`,
    ),

    check(
      "custom_requests_status_check",
      sql`${table.status} IN ('new', 'reviewing', 'quoted', 'completed', 'rejected')`,
    ),
  ],
);
