const { z } = require('zod');

exports.RefreshSchema = z
  .object({
    refreshToken: z.string().min(10),
  })
  .strict();
