import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const businessAlerts = vi.hoisted(() => ({ notifyLowStock: vi.fn().mockResolvedValue(undefined) }));
vi.mock("./businessAlertService.js", () => businessAlerts);

const { openSession } = await import("./cashSessionService.js");
const { createStoreSale } = await import("./storeSaleService.js");
const { Category } = await import("../models/Category.js");
const { Product } = await import("../models/Product.js");
const { clearTestDB, closeTestDB, connectTestDB } = await import("../test/dbTestUtils.js");
const { Types } = await import("mongoose");

beforeAll(connectTestDB);
afterEach(() => {
  vi.clearAllMocks();
  return clearTestDB();
});
afterAll(closeTestDB);

async function createProduct(stock: number) {
  const category = await Category.create({ name: `Cat-${Math.random()}` });
  return Product.create({
    name: "Vela",
    category,
    variants: [
      {
        sku: "VELA-1",
        attributeName: "Color",
        attributeValue: "Verde",
        price: 250000,
        costPrice: 100000,
        stock,
        lowStockThreshold: 1,
      },
    ],
  });
}

describe("createStoreSale: aviso de stock bajo", () => {
  it("evalúa el stock bajo con los cambios de stock una vez concretada la venta", async () => {
    const adminId = new Types.ObjectId().toString();
    await openSession({ openingAmount: 0 }, adminId);
    const product = await createProduct(5);

    await createStoreSale(
      {
        items: [{ productId: product._id.toString(), variantSku: "VELA-1", quantity: 4 }],
        paymentMethod: "debit",
      },
      adminId,
    );

    expect(businessAlerts.notifyLowStock).toHaveBeenCalledTimes(1);
    expect(businessAlerts.notifyLowStock).toHaveBeenCalledWith([
      expect.objectContaining({ variantSku: "VELA-1", previousStock: 5, newStock: 1 }),
    ]);
  });

  it("no avisa si la venta falla por falta de stock", async () => {
    const adminId = new Types.ObjectId().toString();
    await openSession({ openingAmount: 0 }, adminId);
    const product = await createProduct(1);

    await expect(
      createStoreSale(
        { items: [{ productId: product._id.toString(), variantSku: "VELA-1", quantity: 3 }], paymentMethod: "debit" },
        adminId,
      ),
    ).rejects.toThrow();

    expect(businessAlerts.notifyLowStock).not.toHaveBeenCalled();
  });
});
