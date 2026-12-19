const { HttpStatus } = require('../../../common/constants/http-status');

// Orders response catalog — prefix 13xxx. This service owns all its codes.
exports.ORDER_RESPONSE = {
  SUCCESS: {
    CREATED: { HTTP: HttpStatus.CREATED, CODE: 13001, MESSAGE_TH: 'สร้างคำสั่งซื้อสำเร็จ', MESSAGE_EN: 'Order created' },
    OK: { HTTP: HttpStatus.OK, CODE: 13000, MESSAGE_TH: 'สำเร็จ', MESSAGE_EN: 'Success' },
  },
  ERROR: {
    NOT_FOUND: { HTTP: HttpStatus.NOT_FOUND, CODE: 13404, MESSAGE_TH: 'ไม่พบคำสั่งซื้อ', MESSAGE_EN: 'Order not found' },
    VALIDATION_ERROR: { HTTP: HttpStatus.BAD_REQUEST, CODE: 13422, MESSAGE_TH: 'ข้อมูลไม่ถูกต้อง', MESSAGE_EN: 'Validation failed' },
    INTERNAL_ERROR: {
      HTTP: HttpStatus.INTERNAL_SERVER_ERROR,
      CODE: 13500,
      MESSAGE_TH: 'เกิดข้อผิดพลาดในระบบ',
      MESSAGE_EN: 'Internal server error',
    },
  },
};
