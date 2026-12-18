import { supabase, isConfigured } from "@/lib/supabase";
import { products as localProducts, Product, normalizeAssetUrl } from "@/data/products";
import { DatabaseError } from "@/lib/exceptions";

function normalizeDbProductCopy(value: string, fallbackValue: string): string {
  if (!value) return fallbackValue;
  if (
    /\bcold[- ]pressed\b|\britual\b|\bkept quietly\b|\bquiet hydration\b/i.test(value) &&
    fallbackValue
  ) {
    return fallbackValue;
  }
  return value
    .replace(/\bcold[- ]pressed\b/gi, "pure")
    .replace(/\bcold[- ]pressing\b/gi, "infusing")
    .replace(/\bkept quietly\b/gi, "")
    .replace(/\brituals\b/gi, "routines")
    .replace(/\britual\b/gi, "routine");
}

function mapDbProductToProduct(row: Record<string, unknown>): Product {
  const slug = String(row.slug || "");
  const fallback = localProducts.find((p) => p.slug === slug);
  const image = normalizeAssetUrl(String(row.image || fallback?.image || ""));
  const altImage = normalizeAssetUrl(
    String(row.alt_image ?? row.altImage ?? fallback?.altImage ?? ""),
  );
  const rawImages = Array.isArray(row.images) ? (row.images as string[]) : fallback?.images;
  const images = (rawImages && rawImages.length > 0 ? rawImages : [image, altImage])
    .filter(Boolean)
    .map((img) => normalizeAssetUrl(img));

  return {
    slug,
    name: String(row.name || fallback?.name || ""),
    tagline: normalizeDbProductCopy(String(row.tagline || ""), fallback?.tagline || ""),
    price: Number(row.price ?? fallback?.price ?? 0),
    compareAtPrice:
      row.compare_at_price !== null && row.compare_at_price !== undefined
        ? Number(row.compare_at_price)
        : row.compareAtPrice !== undefined
          ? Number(row.compareAtPrice)
          : fallback?.compareAtPrice,
    saleBadge: row.sale_badge
      ? String(row.sale_badge)
      : row.saleBadge
        ? String(row.saleBadge)
        : fallback?.saleBadge,
    size: String(row.size || fallback?.size || ""),
    image,
    altImage: altImage || undefined,
    images,
    short: normalizeDbProductCopy(
      String(row.short || row.description || ""),
      fallback?.short || "",
    ),
    benefits: Array.isArray(row.benefits) ? (row.benefits as string[]) : fallback?.benefits || [],
    ingredients: Array.isArray(row.ingredients)
      ? (row.ingredients as string[])
      : fallback?.ingredients || [],
    directions: Array.isArray(row.directions)
      ? (row.directions as string[])
      : fallback?.directions || [],
    howToUse: Array.isArray(row.how_to_use)
      ? (row.how_to_use as string[])
      : Array.isArray(row.howToUse)
        ? (row.howToUse as string[])
        : fallback?.howToUse || [],
    shelfLife: String(row.shelf_life || row.shelfLife || fallback?.shelfLife || ""),
    category: String(row.category || fallback?.category || "face"),
    sku: row.sku ? String(row.sku) : fallback?.sku,
    stock: row.stock !== undefined && row.stock !== null ? Number(row.stock) : fallback?.stock,
    collections: Array.isArray(row.collections)
      ? (row.collections as string[])
      : fallback?.collections,
    variants: Array.isArray(row.variants) ? (row.variants as Product["variants"]) : fallback?.variants,
    isFeatured:
      row.is_featured !== undefined
        ? Boolean(row.is_featured)
        : row.isFeatured !== undefined
          ? Boolean(row.isFeatured)
          : fallback?.isFeatured,
    isTrending:
      row.is_trending !== undefined
        ? Boolean(row.is_trending)
        : row.isTrending !== undefined
          ? Boolean(row.isTrending)
          : fallback?.isTrending,
  };
}

function mapProductToDbRow(p: Partial<Product>): Record<string, unknown> {
  const db: Record<string, unknown> = {};
  if (p.slug !== undefined) db.slug = p.slug;
  if (p.name !== undefined) db.name = p.name;
  if (p.tagline !== undefined) db.tagline = p.tagline;
  if (p.price !== undefined) db.price = p.price;
  if (p.compareAtPrice !== undefined) db.compare_at_price = p.compareAtPrice ?? null;
  if (p.saleBadge !== undefined) db.sale_badge = p.saleBadge ?? null;
  if (p.size !== undefined) db.size = p.size;
  if (p.short !== undefined) db.short = p.short;
  if (p.image !== undefined) db.image = p.image;
  if (p.altImage !== undefined) db.alt_image = p.altImage;
  if (p.images !== undefined) db.images = p.images;
  if (p.category !== undefined) db.category = p.category;
  if (p.sku !== undefined) db.sku = p.sku;
  if (p.stock !== undefined) db.stock = p.stock;
  if (p.collections !== undefined) db.collections = p.collections;
  if (p.variants !== undefined) db.variants = p.variants;
  if (p.benefits !== undefined) db.benefits = p.benefits;
  if (p.ingredients !== undefined) db.ingredients = p.ingredients;
  if (p.directions !== undefined) db.directions = p.directions;
  if (p.howToUse !== undefined) db.how_to_use = p.howToUse;
  if (p.shelfLife !== undefined) db.shelf_life = p.shelfLife;
  if (p.isFeatured !== undefined) db.is_featured = p.isFeatured;
  if (p.isTrending !== undefined) db.is_trending = p.isTrending;
  return db;
}

// Fallback Local Storage Key
const LOCAL_PRODUCTS_KEY = "root_local_products_v1";

// Helper to enrich static products with Variants, SKU, Stock, Images, Collections, isFeatured, isTrending
function enrichProducts(baseProducts: Product[]): Product[] {
  return baseProducts.map((p) => {
    const slug = p.slug;
    const enriched: Product = {
      ...p,
      sku:
        p.sku ||
        `${slug
          .split("-")
          .map((w: string) => w[0].toUpperCase())
          .join("")}-${p.size.replace(/\s+/g, "")}`,
      stock: p.stock !== undefined ? p.stock : 25,
      images: p.images || [p.image, p.altImage || p.image].filter(Boolean),
      collections:
        p.collections ||
        (slug.includes("glow") ? ["bestsellers", "glow-series"] : ["new-arrivals"]),
      isFeatured: p.isFeatured !== undefined ? p.isFeatured : slug === "glow-drops",
      isTrending: p.isTrending !== undefined ? p.isTrending : slug === "glow-face-pack",
      variants: p.variants || [
        {
          id: `${slug}-var-1`,
          name: p.size,
          sku: `${slug
            .split("-")
            .map((w: string) => w[0].toUpperCase())
            .join("")}-${p.size.replace(/\s+/g, "")}`,
          price: p.price,
          stock: p.stock !== undefined ? p.stock : 15,
        },
        {
          id: `${slug}-var-2`,
          name: p.size.includes("ml")
            ? `${parseInt(p.size) * 2} ml`
            : p.size.includes("g")
              ? `${parseInt(p.size) * 2} g`
              : "Large Size",
          sku: `${slug
            .split("-")
            .map((w: string) => w[0].toUpperCase())
            .join("")}-${p.size.replace(/\s+/g, "")}-LG`,
          price: Math.round(p.price * 1.8),
          stock: 10,
        },
      ],
    };
    return enriched;
  });
}

let runtimeProductsCache: Product[] | null = null;

// Initialize Local Products list from LocalStorage or Fallback Static List
function getStoredProducts(): Product[] {
  if (runtimeProductsCache && runtimeProductsCache.length > 0) {
    return [...runtimeProductsCache];
  }
  if (typeof window === "undefined") {
    const enriched = enrichProducts(localProducts);
    runtimeProductsCache = enriched;
    return [...enriched];
  }
  const stored = localStorage.getItem(LOCAL_PRODUCTS_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const normalized = parsed.map((p: Product) => ({
          ...p,
          image: normalizeAssetUrl(p.image),
          altImage: normalizeAssetUrl(p.altImage),
          images: Array.isArray(p.images) ? p.images.map((img) => normalizeAssetUrl(img)) : p.images,
        }));
        runtimeProductsCache = normalized;
        return [...normalized];
      }
    } catch (e) {
      console.error("Failed to parse stored products, falling back", e);
    }
  }
  const enriched = enrichProducts(localProducts);
  runtimeProductsCache = enriched;
  try {
    localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(enriched));
  } catch (err) {
    console.warn("[Product Repository] Initial cache write warning:", err);
  }
  return [...enriched];
}

function saveStoredProducts(productsList: Product[]) {
  runtimeProductsCache = [...productsList];
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(productsList));
  } catch (err) {
    console.warn("[Product Repository] LocalStorage write quota reached, optimizing payload:", err);
    try {
      // Lighten stored products by capping images array to max 4 images per product
      const lightened = productsList.map((p) => ({
        ...p,
        images: (p.images || (p.image ? [p.image] : [])).slice(0, 4),
      }));
      localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(lightened));
    } catch (e2) {
      console.error(
        "[Product Repository] LocalStorage full; keeping product catalog safely in memory:",
        e2,
      );
    }
  }
}

export const productRepository = {
  // Read all products
  async getAllProducts(): Promise<Product[]> {
    try {
      const { data, error } = await supabase.from("products").select("*");

      if (error) {
        throw new DatabaseError("Failed to fetch products from Supabase", error);
      }

      if (data && data.length > 0) {
        const mapped = (data as Record<string, unknown>[]).map(mapDbProductToProduct);
        saveStoredProducts(mapped);
        return mapped;
      }

      return getStoredProducts();
    } catch (error) {
      console.warn(
        "[Product Repository]: Gracefully falling back to persistent local catalog after database error/missing table:",
        error,
      );
      return getStoredProducts();
    }
  },

  // Read single product by slug
  async getProductBySlug(slug: string): Promise<Product | null> {
    try {
      const { data, error } = await supabase.from("products").select("*").eq("slug", slug).single();

      if (error) {
        throw new DatabaseError(`Failed to fetch product with slug: ${slug}`, error);
      }

      if (data && (data as Record<string, unknown>).slug) {
        return mapDbProductToProduct(data as Record<string, unknown>);
      }

      const localList = getStoredProducts();
      return localList.find((p) => p.slug === slug) || null;
    } catch (error) {
      console.warn(
        `[Product Repository]: Gracefully falling back to persistent local search for slug "${slug}":`,
        error,
      );
      const localList = getStoredProducts();
      return localList.find((p) => p.slug === slug) || null;
    }
  },

  // CRUD: Create Product
  async createProduct(product: Product): Promise<Product> {
    const localList = getStoredProducts();

    // Auto-disambiguate slug if it already exists (e.g. adding another "herbal-shampoo")
    let uniqueSlug = product.slug;
    let counter = 2;
    while (localList.some((p) => p.slug === uniqueSlug)) {
      uniqueSlug = `${product.slug}-${counter}`;
      counter++;
    }

    const newProduct: Product = {
      ...product,
      slug: uniqueSlug,
      image: product.image || (product.images && product.images[0]) || "",
      images:
        product.images && product.images.length > 0
          ? product.images
          : [product.image].filter(Boolean),
      collections: product.collections || [],
      variants: product.variants || [],
    };

    try {
      const dbPayload = isConfigured ? mapProductToDbRow(newProduct) : newProduct;
      const { data, error } = await supabase.from("products").insert(dbPayload).select().single();
      if (error) {
        console.warn("[Product Repository] Supabase insert note:", error);
      }

      const updatedList = [...localList.filter((p) => p.slug !== newProduct.slug), newProduct];
      saveStoredProducts(updatedList);

      return data ? mapDbProductToProduct(data as Record<string, unknown>) : newProduct;
    } catch (error) {
      console.warn("[Product Repository] Create DB failed, persisting locally:", error);
      const updatedList = [...localList.filter((p) => p.slug !== newProduct.slug), newProduct];
      saveStoredProducts(updatedList);
      return newProduct;
    }
  },

  // CRUD: Update Product
  async updateProduct(slug: string, updatedFields: Partial<Product>): Promise<Product> {
    try {
      const dbUpdates = isConfigured ? mapProductToDbRow(updatedFields) : updatedFields;
      const { data, error } = await supabase
        .from("products")
        .update(dbUpdates)
        .eq("slug", slug)
        .select()
        .single();

      if (error) {
        console.warn("[Product Repository] Supabase update note:", error);
      }

      const localList = getStoredProducts();
      const idx = localList.findIndex((p) => p.slug === slug);
      if (idx === -1) {
        const fallbackProduct: Product = {
          ...(updatedFields as Product),
          slug,
        };
        saveStoredProducts([...localList, fallbackProduct]);
        return fallbackProduct;
      }

      const mergedProduct = { ...localList[idx], ...updatedFields };
      localList[idx] = mergedProduct;
      saveStoredProducts(localList);

      return data ? mapDbProductToProduct(data as Record<string, unknown>) : mergedProduct;
    } catch (error) {
      console.warn("[Product Repository] Update DB failed, saving changes locally:", error);
      const localList = getStoredProducts();
      const idx = localList.findIndex((p) => p.slug === slug);
      if (idx === -1) {
        const fallbackProduct: Product = {
          ...(updatedFields as Product),
          slug,
        };
        saveStoredProducts([...localList, fallbackProduct]);
        return fallbackProduct;
      }
      const mergedProduct = { ...localList[idx], ...updatedFields };
      localList[idx] = mergedProduct;
      saveStoredProducts(localList);
      return mergedProduct;
    }
  },

  // Safe stock decrement during customer/guest checkout without triggering Admin-only product RLS errors
  async decrementStock(slug: string, qty: number): Promise<void> {
    if (!slug || qty <= 0) return;
    const localList = getStoredProducts();
    const idx = localList.findIndex((p) => p.slug === slug);
    if (idx !== -1) {
      const current = localList[idx].stock ?? 25;
      localList[idx] = { ...localList[idx], stock: Math.max(0, current - qty) };
      saveStoredProducts(localList);
    }
    if (isConfigured) {
      try {
        await supabase.rpc("decrement_product_stock", { p_slug: slug, p_qty: qty });
      } catch (err) {
        console.warn("[Product Repository] Stock RPC warning:", err);
      }
    }
  },

  // CRUD: Delete Product
  async deleteProduct(slug: string): Promise<boolean> {
    try {
      const { error } = await supabase.from("products").delete().eq("slug", slug);
      if (error) {
        throw new DatabaseError("Failed to delete product from database", error);
      }

      const localList = getStoredProducts();
      const filtered = localList.filter((p) => p.slug !== slug);
      saveStoredProducts(filtered);
      return true;
    } catch (error) {
      console.warn("[Product Repository] Delete DB failed, removing locally:", error);
      const localList = getStoredProducts();
      const filtered = localList.filter((p) => p.slug !== slug);
      saveStoredProducts(filtered);
      return true;
    }
  },

  // Advanced Querying with Search, Sort, Filter, Pagination
  async getQueriedProducts(options: {
    search?: string;
    category?: string;
    collection?: string;
    sort?: "price-asc" | "price-desc" | "name-asc" | "name-desc" | "newest";
    page?: number;
    limit?: number;
    featuredOnly?: boolean;
    trendingOnly?: boolean;
  }): Promise<{ products: Product[]; total: number; pages: number }> {
    const allProducts = await this.getAllProducts();
    let filtered = [...allProducts];

    // Search filter (name, tagline, short, ingredients)
    if (options.search) {
      const q = options.search.toLowerCase().trim();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.short.toLowerCase().includes(q) ||
          p.ingredients.some((ing) => ing.toLowerCase().includes(q)),
      );
    }

    // Category filter
    if (options.category && options.category !== "all") {
      filtered = filtered.filter(
        (p) => p.category.toLowerCase() === options.category?.toLowerCase(),
      );
    }

    // Collection filter
    if (options.collection && options.collection !== "all") {
      filtered = filtered.filter((p) =>
        p.collections?.some((c) => c.toLowerCase() === options.collection?.toLowerCase()),
      );
    }

    // Featured/Trending filters
    if (options.featuredOnly) {
      filtered = filtered.filter((p) => p.isFeatured);
    }
    if (options.trendingOnly) {
      filtered = filtered.filter((p) => p.isTrending);
    }

    // Sorting
    if (options.sort) {
      switch (options.sort) {
        case "price-asc":
          filtered.sort((a, b) => a.price - b.price);
          break;
        case "price-desc":
          filtered.sort((a, b) => b.price - a.price);
          break;
        case "name-asc":
          filtered.sort((a, b) => a.name.localeCompare(b.name));
          break;
        case "name-desc":
          filtered.sort((a, b) => b.name.localeCompare(a.name));
          break;
        case "newest":
          // Since we might not have a createdAt on products, we can use their relative position
          // or fallback to alphabetical or defaults
          break;
      }
    }

    const total = filtered.length;
    const limit = options.limit || 12;
    const page = options.page || 1;
    const pages = Math.ceil(total / limit);
    const startIdx = (page - 1) * limit;
    const paginatedProducts = filtered.slice(startIdx, startIdx + limit);

    return {
      products: paginatedProducts,
      total,
      pages,
    };
  },

  // Get Related Products (sharing category or collections, excluding current)
  async getRelatedProducts(productSlug: string, limit = 4): Promise<Product[]> {
    const all = await this.getAllProducts();
    const target = all.find((p) => p.slug === productSlug);
    if (!target) return all.slice(0, limit);

    // Filter out current product
    const otherProducts = all.filter((p) => p.slug !== productSlug);

    // Calculate score based on shared categories and collections
    const scored = otherProducts.map((p) => {
      let score = 0;
      if (p.category === target.category) score += 3;

      const sharedCollections = p.collections?.filter((c) => target.collections?.includes(c)) || [];
      score += sharedCollections.length * 2;

      return { product: p, score };
    });

    // Sort by score descending and return top matches
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((s) => s.product);
  },
};

export default productRepository;
