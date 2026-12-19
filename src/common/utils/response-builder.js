const { CONFIG } = require('../constants/config');

class ResponseBuilder {
  constructor() {
    this.appName = CONFIG.APP_NAME;
  }

  serviceName(res) {
    const base = res.req.baseUrl;
    if (!base) {
      return this.appName.toUpperCase();
    }
    if (base.startsWith('/')) {
      return base.slice(1).toUpperCase();
    }
    return base.toUpperCase();
  }

  ResponseSuccess(res, message) {
    return res.status(message.HTTP).send({
      status: {
        code: message.CODE,
        message: { TH: message.MESSAGE_TH, EN: message.MESSAGE_EN },
      },
      service: this.serviceName(res),
    });
  }

  ResponseSuccessWithData(res, data, message) {
    return res.status(message.HTTP).send({
      status: {
        code: message.CODE,
        message: { TH: message.MESSAGE_TH, EN: message.MESSAGE_EN },
      },
      result: { data },
      service: this.serviceName(res),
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
      service: this.serviceName(res),
    });
  }

  ErrorBuilder(res, err) {
    let errors = err.detail;
    if (err.detail && err.detail.errors) {
      errors = err.detail.errors;
    }
    return res.status(err.http).send({
      status: {
        code: err.code,
        message: { TH: err.message_th, EN: err.message_en },
        errors,
      },
    });
  }
}

module.exports = new ResponseBuilder();
