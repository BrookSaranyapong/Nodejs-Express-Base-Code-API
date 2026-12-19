const { z } = require('zod');

exports.CreateProductSchema = z
  .object({
    name: z.string().min(1).max(120).trim(),
    price: z.number().min(0),
    description: z.string().max(500).trim().optional(),
  })
  .strict();
