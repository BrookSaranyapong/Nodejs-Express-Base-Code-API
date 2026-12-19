const InventoryMemoryRepository = require('./inventory.memory.repository');

describe('InventoryMemoryRepository', () => {
  it('seeds JSON fixtures', async () => {
    const repo = new InventoryMemoryRepository();
    const all = await repo.findAll();
    expect(all.length).toBeGreaterThanOrEqual(2);
  });

  it('creates then finds by id', async () => {
    const repo = new InventoryMemoryRepository();
    const created = await repo.create({ sku: 'SKU-TEST', quantity: 7 });
    const found = await repo.findById(created.id);
    expect(found).toMatchObject({ sku: 'SKU-TEST', quantity: 7 });
  });

  it('returns undefined when the id is missing', async () => {
    const repo = new InventoryMemoryRepository();
    expect(await repo.findById(99999)).toBeUndefined();
  });
});
