const { randomUUID } = require('node:crypto');
const ApplicationError = require('../../../common/errors/application-error');
const { signAccess, signRefresh, decode } = require('../../../common/utils/jwt');
const { AUTH_RESPONSE } = require('../constants/auth.response');

const toPublicUser = (user) => ({ id: user.id, email: user.email, name: user.name, role: user.role });

class AuthService {
  constructor(userRepo, tokenRepo, hasher) {
    this.userRepo = userRepo;
    this.tokenRepo = tokenRepo;
    this.hasher = hasher;
  }

  async register({ email, password, name }) {
    if (await this.userRepo.findByEmail(email)) {
      throw new ApplicationError(AUTH_RESPONSE.ERROR.EMAIL_TAKEN);
    }

    const passwordHash = await this.hasher.hashPassword(password);
    const user = await this.userRepo.create({ email, passwordHash, name });
    return toPublicUser(user);
  }

  async login({ email, password }) {
    const user = await this.userRepo.findByEmail(email);
    let passwordOk = false;
    if (user) {
      passwordOk = await this.hasher.verifyPassword(password, user.passwordHash);
    }
    if (!passwordOk) {
      throw new ApplicationError(AUTH_RESPONSE.ERROR.INVALID_CREDENTIALS);
    }

    return { user: toPublicUser(user), ...(await this.#issueTokens(user.id, user.role)) };
  }

  async refresh({ refreshToken }) {
    const stored = await this.tokenRepo.find(refreshToken);
    if (!stored) {
      throw new ApplicationError(AUTH_RESPONSE.ERROR.INVALID_REFRESH_TOKEN);
    }

    const user = await this.userRepo.findById(stored.userId);
    if (!user) {
      throw new ApplicationError(AUTH_RESPONSE.ERROR.USER_NOT_FOUND);
    }

    await this.tokenRepo.delete(refreshToken);
    return this.#issueTokens(user.id, user.role);
  }

  async logout({ refreshToken }) {
    const removed = await this.tokenRepo.delete(refreshToken);
    if (!removed) {
      throw new ApplicationError(AUTH_RESPONSE.ERROR.INVALID_REFRESH_TOKEN);
    }

    return { success: true };
  }

  async getUserById(id) {
    const user = await this.userRepo.findById(id);
    if (!user) {
      throw new ApplicationError(AUTH_RESPONSE.ERROR.USER_NOT_FOUND);
    }

    return toPublicUser(user);
  }

  async #issueTokens(userId, role) {
    const accessToken = signAccess({ sub: userId, role });
    const refreshToken = signRefresh({ sub: userId, jti: randomUUID() });
    const decoded = decode(refreshToken);
    const ttlSeconds = decoded.exp - Math.floor(Date.now() / 1000);
    await this.tokenRepo.save(refreshToken, userId, ttlSeconds);
    return { accessToken, refreshToken };
  }
}

module.exports = AuthService;
