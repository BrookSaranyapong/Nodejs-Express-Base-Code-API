const ApplicationError = require('../../../common/errors/application-error');
const { AUTH_RESPONSE } = require('../constants/auth.response');

// Never leak passwordHash out of the service.
const toPublicUser = (user) => ({ id: user.id, email: user.email, name: user.name, role: user.role });

// Business logic lives here. Its collaborators (repository, password hasher)
// are injected, so unit tests can pass fakes with no DB or real hashing.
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
    if (!user || !(await this.hasher.verifyPassword(password, user.passwordHash))) {
      throw new ApplicationError(AUTH_RESPONSE.ERROR.INVALID_CREDENTIALS);
    }

    return { user: toPublicUser(user), ...(await this.#issueTokens(user.id)) };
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
    return this.#issueTokens(user.id);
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

  // Mock token issuance — the refresh token is persisted, the access token is
  // still a placeholder string. Replace with real JWT signing as a later step.
  async #issueTokens(userId) {
    const accessToken = `mock_access_token_${userId}_${Date.now()}`;
    const refreshToken = `mock_refresh_token_${userId}_${Date.now()}`;
    await this.repo.saveRefreshToken(refreshToken, userId);
    return { accessToken, refreshToken };
  }
}

module.exports = AuthService;
