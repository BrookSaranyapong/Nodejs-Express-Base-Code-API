const DEMO_USERS = [
  {
    id: 1,
    email: 'user@example.com',
    passwordHash: '$argon2id$v=19$m=65536,t=3,p=4$H1EqUq+L0GBe3qeKc/V13A$eF04yDjr4SlXUrusZyGSXVFH2fTRT/oYWReCGvwc0m8',
    name: 'John Doe',
    role: 'user',
  },
  {
    id: 2,
    email: 'admin@example.com',
    passwordHash: '$argon2id$v=19$m=65536,t=3,p=4$j5WmHTVc8yI6DPOFwYxGSw$U7U6mzQz4tyMj/dUaC4ew69FJyjWWUYljwEnHFGp8aI',
    name: 'Admin User',
    role: 'admin',
  },
];

class UserMemoryRepository {
  constructor() {
    this.users = DEMO_USERS.map((user) => ({ ...user }));
    this.seq = this.users.length;
  }

  async findByEmail(email) {
    return this.users.find((user) => user.email === email);
  }

  async findById(id) {
    return this.users.find((user) => user.id === Number(id));
  }

  async create({ email, passwordHash, name }) {
    const user = { id: ++this.seq, email, passwordHash, name, role: 'user' };
    this.users.push(user);
    return user;
  }
}

module.exports = UserMemoryRepository;
