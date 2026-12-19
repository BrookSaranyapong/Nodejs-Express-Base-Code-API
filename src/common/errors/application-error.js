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
