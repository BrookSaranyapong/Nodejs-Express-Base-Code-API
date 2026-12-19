const { makeErrors } = require('./make-errors');

const CATALOG = {
  ERROR: {
    NOT_FOUND: { HTTP: 404, CODE: 9404, MESSAGE_TH: 'ไม่พบ', MESSAGE_EN: 'Not found' },
    VALIDATION_ERROR: { HTTP: 400, CODE: 9422, MESSAGE_TH: 'ผิด', MESSAGE_EN: 'Invalid' },
  },
};

describe('makeErrors', () => {
  it('builds one thrower per ERROR key carrying http/code/messages', () => {
    const errs = makeErrors(CATALOG);
    const error = errs.NOT_FOUND();
    expect(error).toBeInstanceOf(Error);
    expect(error).toMatchObject({ http: 404, code: 9404, message_en: 'Not found', message_th: 'ไม่พบ' });
  });

  it('passes an optional detail through', () => {
    const errs = makeErrors(CATALOG);
    const error = errs.VALIDATION_ERROR({ errors: { email: ['bad'] } });
    expect(error.detail).toEqual({ errors: { email: ['bad'] } });
  });
});
