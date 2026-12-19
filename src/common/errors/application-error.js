// Built from a response-catalog entry ({ HTTP, CODE, MESSAGE_TH, MESSAGE_EN })
// owned by a specific service — there is no shared/common catalog.
module.exports = class ApplicationError extends Error {
  constructor(error, detail) {
    super(error.MESSAGE_EN);
    this.http = error.HTTP;
    this.code = error.CODE;
    this.message_th = error.MESSAGE_TH;
    this.message_en = error.MESSAGE_EN;
    this.detail = detail;
  }
};
