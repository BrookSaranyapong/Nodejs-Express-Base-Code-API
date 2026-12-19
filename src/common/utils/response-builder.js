const { CONFIG } = require('../constants/config');

class ResponseBuilder {
  constructor() {
    this.appName = CONFIG.APP_NAME;
  }

  serviceName(res) {
    if (res.locals.service) {
      return res.locals.service;
    }
    return this.appName;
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

  ResponseSuccessWithDataPaginate(res, data, pagination, message) {
    const totalPages = Math.ceil(pagination.total / pagination.limit);
    return res.status(message.HTTP).send({
      status: {
        code: message.CODE,
        message: { TH: message.MESSAGE_TH, EN: message.MESSAGE_EN },
      },
      result: {
        data,
        pagination: { page: pagination.page, limit: pagination.limit, total: pagination.total, totalPages },
      },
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
