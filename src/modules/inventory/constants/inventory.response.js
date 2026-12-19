const { HttpStatus } = require('../../../common/constants/http-status');

// Inventory response catalog — prefix 14xxx. This service owns all its codes.
exports.INVENTORY_RESPONSE = {
  SUCCESS: {
    CREATED: { HTTP: HttpStatus.CREATED, CODE: 14001, MESSAGE_TH: 'เพิ่มสินค้าคงคลังสำเร็จ', MESSAGE_EN: 'Inventory item created' },
    OK: { HTTP: HttpStatus.OK, CODE: 14000, MESSAGE_TH: 'สำเร็จ', MESSAGE_EN: 'Success' },
  },
  ERROR: {
    NOT_FOUND: { HTTP: HttpStatus.NOT_FOUND, CODE: 14404, MESSAGE_TH: 'ไม่พบสินค้าคงคลัง', MESSAGE_EN: 'Inventory item not found' },
    VALIDATION_ERROR: { HTTP: HttpStatus.BAD_REQUEST, CODE: 14422, MESSAGE_TH: 'ข้อมูลไม่ถูกต้อง', MESSAGE_EN: 'Validation failed' },
    INTERNAL_ERROR: {
      HTTP: HttpStatus.INTERNAL_SERVER_ERROR,
      CODE: 14500,
      MESSAGE_TH: 'เกิดข้อผิดพลาดในระบบ',
      MESSAGE_EN: 'Internal server error',
    },
  },
};
