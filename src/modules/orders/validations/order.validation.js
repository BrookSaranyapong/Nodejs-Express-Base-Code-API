const { z } = require('zod');

exports.CreateOrderSchema = z
  .object({
    productSku: z.string().min(1).max(64).trim(),
    quantity: z.number().int().min(1),
    total: z.number().min(0).optional(),
    status: z.enum(['pending', 'paid', 'cancelled']).optional(),
  })
  .strict();
