const { HttpStatus } = require('../../../common/constants/http-status');

exports.AUTH_RESPONSE = {
  SERVICE: 'AUTH-SERVICE',
  SUCCESS: {
    LOGIN: { HTTP: HttpStatus.OK, CODE: 11000, MESSAGE_TH: 'เข้าสู่ระบบสำเร็จ', MESSAGE_EN: 'Login successful' },
    REGISTER: { HTTP: HttpStatus.CREATED, CODE: 11001, MESSAGE_TH: 'สมัครสมาชิกสำเร็จ', MESSAGE_EN: 'Registration successful' },
    REFRESH: { HTTP: HttpStatus.OK, CODE: 11002, MESSAGE_TH: 'ต่ออายุโทเคนสำเร็จ', MESSAGE_EN: 'Token refreshed' },
    LOGOUT: { HTTP: HttpStatus.OK, CODE: 11003, MESSAGE_TH: 'ออกจากระบบสำเร็จ', MESSAGE_EN: 'Logout successful' },
    ME: { HTTP: HttpStatus.OK, CODE: 11004, MESSAGE_TH: 'สำเร็จ', MESSAGE_EN: 'Success' },
  },
  ERROR: {
    INVALID_CREDENTIALS: {
      HTTP: HttpStatus.UNAUTHORIZED,
      CODE: 11401,
      MESSAGE_TH: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
      MESSAGE_EN: 'Invalid email or password',
    },
    EMAIL_TAKEN: {
      HTTP: HttpStatus.BAD_REQUEST,
      CODE: 11400,
      MESSAGE_TH: 'อีเมลนี้ถูกใช้งานแล้ว',
      MESSAGE_EN: 'Email already taken',
    },
    INVALID_REFRESH_TOKEN: {
      HTTP: HttpStatus.UNAUTHORIZED,
      CODE: 11402,
      MESSAGE_TH: 'โทเคนไม่ถูกต้อง',
      MESSAGE_EN: 'Invalid refresh token',
    },
    USER_NOT_FOUND: {
      HTTP: HttpStatus.NOT_FOUND,
      CODE: 11404,
      MESSAGE_TH: 'ไม่พบผู้ใช้',
      MESSAGE_EN: 'User not found',
    },
    UNAUTHORIZED: {
      HTTP: HttpStatus.UNAUTHORIZED,
      CODE: 11403,
      MESSAGE_TH: 'ไม่ได้รับอนุญาตให้เข้าถึง',
      MESSAGE_EN: 'Unauthorized',
    },
    FORBIDDEN: {
      HTTP: HttpStatus.FORBIDDEN,
      CODE: 11405,
      MESSAGE_TH: 'สิทธิ์ไม่เพียงพอ',
      MESSAGE_EN: 'Forbidden',
    },
    VALIDATION_ERROR: {
      HTTP: HttpStatus.BAD_REQUEST,
      CODE: 11422,
      MESSAGE_TH: 'ข้อมูลไม่ถูกต้อง',
      MESSAGE_EN: 'Validation failed',
    },
    INTERNAL_ERROR: {
      HTTP: HttpStatus.INTERNAL_SERVER_ERROR,
      CODE: 11500,
      MESSAGE_TH: 'เกิดข้อผิดพลาดในระบบ',
      MESSAGE_EN: 'Internal server error',
    },
  },
};
