const InventoryMemoryRepository = require('./inventory.memory.repository');

describe('InventoryMemoryRepository', () => {
  it('findAll returns a page of rows plus the total', async () => {
    const repo = new InventoryMemoryRepository();
    const { rows, total } = await repo.findAll({ limit: 10, offset: 0 });
    expect(total).toBeGreaterThanOrEqual(2);
    expect(rows.length).toBe(total);
  });

  it('findAll respects limit/offset', async () => {
    const repo = new InventoryMemoryRepository();
    const page = await repo.findAll({ limit: 1, offset: 0 });
    expect(page.rows).toHaveLength(1);
    expect(page.total).toBeGreaterThanOrEqual(2);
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
