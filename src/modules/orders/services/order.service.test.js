const OrderService = require('./order.service');

const makeRepo = (seed = []) => {
  const orders = seed.map((order) => ({ ...order }));
  let seq = orders.length;
  return {
    create: async (data) => {
      const row = { id: ++seq, ...data };
      orders.push(row);
      return row;
    },
    findAll: async () => orders,
    findById: async (id) => orders.find((order) => order.id === Number(id)),
  };
};

describe('OrderService', () => {
  it('create then list', async () => {
    const svc = new OrderService(makeRepo());
    await svc.create({ productSku: 'SKU-1', quantity: 2 });
    expect(await svc.list()).toHaveLength(1);
  });

  it('getById returns the order or throws NOT_FOUND', async () => {
    const svc = new OrderService(makeRepo([{ id: 1, productSku: 'SKU-1', quantity: 1 }]));
    await expect(svc.getById(1)).resolves.toMatchObject({ productSku: 'SKU-1' });
    await expect(svc.getById(999)).rejects.toMatchObject({ code: 13404, http: 404 });
  });
});
