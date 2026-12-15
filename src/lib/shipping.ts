export interface ShippingRatesConfig {
  freeShippingAbovePaise: number;
  baseShippingPaise: number;
  per500gAdditionalPaise: number;
}

export const DEFAULT_SHIPPING_CONFIG: ShippingRatesConfig = {
  freeShippingAbovePaise: 99900, // Rs. 999
  baseShippingPaise: 5500, // Rs. 55 for first 500g
  per500gAdditionalPaise: 2500, // +Rs. 25 per additional 500g slab
};

/**
 * Computes India Post shipping fee in paise based on subtotal & total spice weight.
 * - Free shipping when subtotal >= freeShippingAbovePaise
 * - Base rate up to 500g + slab increment per extra 500g
 */
export function calculateShippingPaise(params: {
  subtotalPaise: number;
  totalWeightGram: number;
  config?: Partial<ShippingRatesConfig>;
}): number {
  const freeThreshold =
    params.config?.freeShippingAbovePaise ??
    DEFAULT_SHIPPING_CONFIG.freeShippingAbovePaise;
  const baseFee =
    params.config?.baseShippingPaise ??
    DEFAULT_SHIPPING_CONFIG.baseShippingPaise;
  const extraSlab =
    params.config?.per500gAdditionalPaise ??
    DEFAULT_SHIPPING_CONFIG.per500gAdditionalPaise;

  if (params.subtotalPaise <= 0) return 0;
  if (params.subtotalPaise >= freeThreshold) return 0;

  const extraSlabs = Math.max(0, Math.ceil(params.totalWeightGram / 500) - 1);
  return baseFee + extraSlabs * extraSlab;
}
