const { z } = require('zod');

exports.RegisterSchema = z
  .object({
    email: z.string().trim().email().max(255),
    password: z.string().trim().min(8).max(128),
    name: z.string().trim().min(1).max(100),
  })
  .strict();
