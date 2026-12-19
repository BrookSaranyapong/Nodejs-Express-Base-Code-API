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
    findAll: async () => items,
    findById: async (id) => items.find((item) => item.id === String(id)),
  };
};

describe('ProductService', () => {
  it('create delegates to the repository', async () => {
    const svc = new ProductService(makeRepo());
    const product = await svc.create({ name: 'Desk', price: 120 });
    expect(product).toMatchObject({ name: 'Desk', price: 120 });
  });

  it('list returns everything', async () => {
    const svc = new ProductService(makeRepo([{ id: '1', name: 'A', price: 1 }]));
    expect(await svc.list()).toHaveLength(1);
  });

  it('getById returns the item or throws NOT_FOUND', async () => {
    const svc = new ProductService(makeRepo([{ id: '1', name: 'A', price: 1 }]));
    await expect(svc.getById('1')).resolves.toMatchObject({ name: 'A' });
    await expect(svc.getById('999')).rejects.toMatchObject({ code: 12404, http: 404 });
  });
});
