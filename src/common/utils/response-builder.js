const { CONFIG } = require('../constants/config');

// Formats the response envelope. Every success message is supplied by the
// caller (each service passes its own code from its catalog) — there is no
// shared default. ErrorBuilder expects an ApplicationError; module error
// handlers wrap anything else into one before calling it.
class ResponseBuilder {
  constructor() {
    this.appName = CONFIG.APP_NAME;
  }

  ResponseSuccess(res, message, appName = this.appName) {
    return res.status(message.HTTP).send({
      status: {
        code: message.CODE,
        message: { TH: message.MESSAGE_TH, EN: message.MESSAGE_EN },
      },
      service: appName,
    });
  }

  ResponseSuccessWithData(res, data, message) {
    return res.status(message.HTTP).send({
      status: {
        code: message.CODE,
        message: { TH: message.MESSAGE_TH, EN: message.MESSAGE_EN },
      },
      result: { data },
      service: this.appName,
    });
  }

  ResponseSuccessWithDataPaginate(res, data, message, pagination = { page: 1, limit: 10 }) {
    return res.status(message.HTTP).send({
      status: {
        code: message.CODE,
        message: { TH: message.MESSAGE_TH, EN: message.MESSAGE_EN },
      },
      result: data,
      pagination,
      service: this.appName,
    });
  }

  ErrorBuilder(res, err) {
    return res.status(err.http).send({
      status: {
        code: err.code,
        message: { TH: err.message_th, EN: err.message_en },
        errors: err.detail?.errors ?? err.detail,
      },
    });
  }
}

module.exports = new ResponseBuilder();
