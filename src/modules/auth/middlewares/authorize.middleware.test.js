const authorize = require('./authorize.middleware');

const run = (middleware, req) => new Promise((resolve) => middleware(req, {}, (err) => resolve(err)));

describe('authorize middleware', () => {
  it('allows a user whose role is permitted', async () => {
    const err = await run(authorize('admin'), { user: { id: 1, role: 'admin' } });
    expect(err).toBeUndefined();
  });

  it('forbids a user whose role is not permitted (FORBIDDEN)', async () => {
    const err = await run(authorize('admin'), { user: { id: 2, role: 'user' } });
    expect(err).toMatchObject({ code: 11405, http: 403 });
  });

  it('rejects a request with no authenticated user (UNAUTHORIZED)', async () => {
    const err = await run(authorize('admin'), {});
    expect(err).toMatchObject({ code: 11403, http: 401 });
  });

  it('accepts any of several allowed roles', async () => {
    const err = await run(authorize('admin', 'user'), { user: { id: 3, role: 'user' } });
    expect(err).toBeUndefined();
  });
});
