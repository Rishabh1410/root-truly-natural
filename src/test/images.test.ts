// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { productRepository } from "@/repositories/productRepository";
import { Product } from "@/types";

describe("Multi-Image Product Formulation", () => {
  it("should create and retrieve products with multiple images", async () => {
    const multiImageProduct: Product = {
      slug: "test-multi-image-serum",
      name: "Botanical Multi-Image Serum",
      tagline: "Formulated with pure botanical oils",
      price: 1800,
      size: "50 ml",
      image: "data:image/webp;base64,primaryMockImageData",
      altImage: "data:image/webp;base64,hoverMockImageData",
      images: [
        "data:image/webp;base64,primaryMockImageData",
        "data:image/webp;base64,hoverMockImageData",
        "data:image/webp;base64,galleryImage3",
        "data:image/webp;base64,galleryImage4",
      ],
      short: "Rich antioxidant concentrate",
      benefits: ["Deep hydration", "Enhanced radiance"],
      ingredients: ["Jojoba oil", "Rosehip extract"],
      directions: ["Apply 2-3 drops morning and night"],
      howToUse: ["Massage onto damp face"],
      shelfLife: "12 months",
      category: "face",
      sku: "BMIS-50",
      stock: 35,
      isFeatured: true,
      isTrending: false,
      collections: ["new-arrivals", "bestsellers"],
    };

    const created = await productRepository.createProduct(multiImageProduct);
    expect(created).toBeDefined();
    expect(created?.slug).toBe("test-multi-image-serum");
    expect(created?.images).toHaveLength(4);
    expect(created?.image).toBe("data:image/webp;base64,primaryMockImageData");
    expect(created?.altImage).toBe("data:image/webp;base64,hoverMockImageData");

    // Fetch by slug
    const fetched = await productRepository.getProductBySlug("test-multi-image-serum");
    expect(fetched).toBeDefined();
    expect(fetched?.images).toEqual([
      "data:image/webp;base64,primaryMockImageData",
      "data:image/webp;base64,hoverMockImageData",
      "data:image/webp;base64,galleryImage3",
      "data:image/webp;base64,galleryImage4",
    ]);

    // Update with new image order / additions
    const updatedImages = [
      "data:image/webp;base64,promotedNewCover",
      "data:image/webp;base64,primaryMockImageData",
      "data:image/webp;base64,hoverMockImageData",
    ];

    const updated = await productRepository.updateProduct("test-multi-image-serum", {
      ...multiImageProduct,
      image: updatedImages[0],
      altImage: updatedImages[1],
      images: updatedImages,
    });

    expect(updated).toBeDefined();
    expect(updated?.images).toHaveLength(3);
    expect(updated?.image).toBe("data:image/webp;base64,promotedNewCover");
    expect(updated?.altImage).toBe("data:image/webp;base64,primaryMockImageData");
  });
});
