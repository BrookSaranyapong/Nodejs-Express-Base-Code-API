const { HttpStatus } = require('../../../common/constants/http-status');

// Products response catalog — prefix 12xxx. This service owns all its codes.
exports.PRODUCT_RESPONSE = {
  SUCCESS: {
    CREATED: { HTTP: HttpStatus.CREATED, CODE: 12001, MESSAGE_TH: 'สร้างสินค้าสำเร็จ', MESSAGE_EN: 'Product created' },
    OK: { HTTP: HttpStatus.OK, CODE: 12000, MESSAGE_TH: 'สำเร็จ', MESSAGE_EN: 'Success' },
  },
  ERROR: {
    NOT_FOUND: { HTTP: HttpStatus.NOT_FOUND, CODE: 12404, MESSAGE_TH: 'ไม่พบสินค้า', MESSAGE_EN: 'Product not found' },
    VALIDATION_ERROR: { HTTP: HttpStatus.BAD_REQUEST, CODE: 12422, MESSAGE_TH: 'ข้อมูลไม่ถูกต้อง', MESSAGE_EN: 'Validation failed' },
    INTERNAL_ERROR: {
      HTTP: HttpStatus.INTERNAL_SERVER_ERROR,
      CODE: 12500,
      MESSAGE_TH: 'เกิดข้อผิดพลาดในระบบ',
      MESSAGE_EN: 'Internal server error',
    },
  },
};
