const ProductService = require('./product.service');

const makeRepo = (seed = []) => {
  const items = seed.map((item) => ({ ...item }));
  let seq = items.length;
  return {
    create: async (data) => {
      const row = { id: String(++seq), ...data };
      items.push(row);
      return row;
    },
    findAll: async ({ limit, offset }) => ({ rows: items.slice(offset, offset + limit), total: items.length }),
    findById: async (id) => items.find((item) => item.id === String(id)),
  };
};

describe('ProductService', () => {
  it('create delegates to the repository', async () => {
    const svc = new ProductService(makeRepo());
    const product = await svc.create({ name: 'Desk', price: 120 });
    expect(product).toMatchObject({ name: 'Desk', price: 120 });
  });

  it('list returns a page of rows plus the total', async () => {
    const svc = new ProductService(makeRepo([{ id: '1', name: 'A', price: 1 }]));
    const { rows, total } = await svc.list({ page: 1, limit: 10 });
    expect(total).toBe(1);
    expect(rows).toHaveLength(1);
  });

  it('list applies page/limit as an offset', async () => {
    const svc = new ProductService(makeRepo([{ id: '1' }, { id: '2' }, { id: '3' }]));
    const { rows, total } = await svc.list({ page: 2, limit: 2 });
    expect(total).toBe(3);
    expect(rows).toHaveLength(1);
  });

  it('getById returns the item or throws NOT_FOUND', async () => {
    const svc = new ProductService(makeRepo([{ id: '1', name: 'A', price: 1 }]));
    await expect(svc.getById('1')).resolves.toMatchObject({ name: 'A' });
    await expect(svc.getById('999')).rejects.toMatchObject({ code: 12404, http: 404 });
  });
});
