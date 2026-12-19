const { z } = require('zod');

exports.CreateInventorySchema = z
  .object({
    sku: z.string().min(1).max(64).trim(),
    quantity: z.number().int().min(0).optional(),
    location: z.string().max(64).trim().optional(),
  })
  .strict();
