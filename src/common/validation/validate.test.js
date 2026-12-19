const { z } = require('zod');
const { validate } = require('./validate');

const CATALOG = { ERROR: { VALIDATION_ERROR: { HTTP: 400, CODE: 9422, MESSAGE_TH: 'x', MESSAGE_EN: 'Invalid' } } };

const runMiddleware = (middleware, req) =>
  new Promise((resolve) => {
    const res = { locals: {} };
    middleware(req, res, (err) => resolve({ err, res }));
  });

describe('validate middleware', () => {
  const schema = z.object({ email: z.string().email() });

  it('passes valid input and stores stripped data on res.locals.validated', async () => {
    const middleware = validate({ body: schema }, CATALOG);
    const { err, res } = await runMiddleware(middleware, { body: { email: 'a@b.com', extra: 'ignored' } });
    expect(err).toBeUndefined();
    expect(res.locals.validated.body).toEqual({ email: 'a@b.com' });
  });

  it('forwards VALIDATION_ERROR with per-field string[] on bad input', async () => {
    const middleware = validate({ body: schema }, CATALOG);
    const { err } = await runMiddleware(middleware, { body: { email: 'not-an-email' } });
    expect(err).toMatchObject({ code: 9422, http: 400 });
    expect(Array.isArray(err.detail.errors.email)).toBe(true);
  });
});
