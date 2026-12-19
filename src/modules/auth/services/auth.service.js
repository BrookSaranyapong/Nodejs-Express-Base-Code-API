const ApplicationError = require('../../../common/errors/application-error');
const { signAccess, signRefresh } = require('../../../common/utils/jwt');
const { AUTH_RESPONSE } = require('../constants/auth.response');

const toPublicUser = (user) => ({ id: user.id, email: user.email, name: user.name, role: user.role });

class AuthService {
  constructor(repo, hasher) {
    this.repo = repo;
    this.hasher = hasher;
  }

  async register({ email, password, name }) {
    if (await this.repo.findUserByEmail(email)) {
      throw new ApplicationError(AUTH_RESPONSE.ERROR.EMAIL_TAKEN);
    }

    const passwordHash = await this.hasher.hashPassword(password);
    const user = await this.repo.createUser({ email, passwordHash, name });
    return toPublicUser(user);
  }

  async login({ email, password }) {
    const user = await this.repo.findUserByEmail(email);
    let passwordOk = false;
    if (user) { passwordOk = await this.hasher.verifyPassword(password, user.passwordHash); }
    if (!passwordOk) {
      throw new ApplicationError(AUTH_RESPONSE.ERROR.INVALID_CREDENTIALS);
    }

    return { user: toPublicUser(user), ...(await this.#issueTokens(user.id, user.role)) };
  }

  async refresh({ refreshToken }) {
    const stored = await this.repo.findRefreshToken(refreshToken);
    if (!stored) {
      throw new ApplicationError(AUTH_RESPONSE.ERROR.INVALID_REFRESH_TOKEN);
    }

    const user = await this.repo.findUserById(stored.userId);
    if (!user) {
      throw new ApplicationError(AUTH_RESPONSE.ERROR.USER_NOT_FOUND);
    }

    await this.repo.deleteRefreshToken(refreshToken);
    return this.#issueTokens(user.id, user.role);
  }

  async logout({ refreshToken }) {
    const removed = await this.repo.deleteRefreshToken(refreshToken);
    if (!removed) {
      throw new ApplicationError(AUTH_RESPONSE.ERROR.INVALID_REFRESH_TOKEN);
    }

    return { success: true };
  }

  async getUserById(id) {
    const user = await this.repo.findUserById(id);
    if (!user) {
      throw new ApplicationError(AUTH_RESPONSE.ERROR.USER_NOT_FOUND);
    }

    return toPublicUser(user);
  }

  async #issueTokens(userId, role) {
    const accessToken = signAccess({ sub: userId, role });
    const refreshToken = signRefresh({ sub: userId });
    await this.repo.saveRefreshToken(refreshToken, userId);
    return { accessToken, refreshToken };
  }
}

module.exports = AuthService;
