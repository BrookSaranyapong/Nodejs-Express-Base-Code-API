const { z } = require('zod');

exports.LoginSchema = z
  .object({
    email: z.string().trim().email().max(255),
    password: z.string().trim().min(8).max(128),
  })
  .strict();
