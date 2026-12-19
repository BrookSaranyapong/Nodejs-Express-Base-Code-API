process.env.LOG_LEVEL = 'error';
process.env.AUTH_DRIVER = 'mock';
process.env.TOKEN_DRIVER = 'mock';
process.env.PRODUCTS_DRIVER = 'mock';
process.env.ORDERS_DRIVER = 'mock';
process.env.INVENTORY_DRIVER = 'mock';

const request = require('supertest');
const app = require('./app');

describe('API integration (all mock drivers, no DB)', () => {
  it('GET / is up', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
  });

  it('login a seeded demo user then GET /auth/me with the access token', async () => {
    const login = await request(app).post('/auth/login').send({ email: 'user@example.com', password: 'password123' });
    expect(login.status).toBe(200);
    expect(login.body.service).toBe('AUTH-SERVICE');

    const token = login.body.result.data.accessToken;
    const me = await request(app).get('/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.result.data.email).toBe('user@example.com');
  });

  it('GET /auth/me without a token -> 401 (11403)', async () => {
    const res = await request(app).get('/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.status.code).toBe(11403);
  });

  it('refresh rotates the token; reusing the old one -> 401', async () => {
    const login = await request(app).post('/auth/login').send({ email: 'admin@example.com', password: 'admin123' });
    const rt = login.body.result.data.refreshToken;
    expect((await request(app).post('/auth/refresh').send({ refreshToken: rt })).status).toBe(200);
    expect((await request(app).post('/auth/refresh').send({ refreshToken: rt })).status).toBe(401);
  });

  it('validation error -> 400 with per-field string[]', async () => {
    const res = await request(app).post('/auth/login').send({ email: 'bad' });
    expect(res.status).toBe(400);
    expect(res.body.status.code).toBe(11422);
    expect(Array.isArray(res.body.status.errors.email)).toBe(true);
  });

  it('inventory create (201) + list, service tag INVENTORY-SERVICE', async () => {
    const created = await request(app).post('/inventory').send({ sku: 'SKU-IT', quantity: 3 });
    expect(created.status).toBe(201);
    expect(created.body.service).toBe('INVENTORY-SERVICE');

    const list = await request(app).get('/inventory');
    expect(list.status).toBe(200);
    expect(list.body.result.data.length).toBeGreaterThanOrEqual(3);
    expect(list.body.result.pagination.total).toBeGreaterThanOrEqual(3);

    const paged = await request(app).get('/inventory?page=1&limit=1');
    expect(paged.body.result.data).toHaveLength(1);
    expect(paged.body.result.pagination).toMatchObject({ page: 1, limit: 1 });
  });

  it('products create + get by id', async () => {
    const created = await request(app).post('/products').send({ name: 'Cable', price: 9.9 });
    expect(created.status).toBe(201);

    const id = created.body.result.data.id;
    const fetched = await request(app).get(`/products/${id}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.result.data.name).toBe('Cable');
  });

  it('admin route: admin -> 200, user -> 403 (11405), no token -> 401', async () => {
    const admin = await request(app).post('/auth/login').send({ email: 'admin@example.com', password: 'admin123' });
    const user = await request(app).post('/auth/login').send({ email: 'user@example.com', password: 'password123' });
    const adminToken = admin.body.result.data.accessToken;
    const userToken = user.body.result.data.accessToken;

    expect((await request(app).get('/auth/admin').set('Authorization', `Bearer ${adminToken}`)).status).toBe(200);

    const forbidden = await request(app).get('/auth/admin').set('Authorization', `Bearer ${userToken}`);
    expect(forbidden.status).toBe(403);
    expect(forbidden.body.status.code).toBe(11405);

    expect((await request(app).get('/auth/admin')).status).toBe(401);
  });
});
