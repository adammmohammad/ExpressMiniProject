import { LoginRequestSchema } from "@/schemas/login.schema.js";

export class LoginRequest {
  email: string;
  password: string;

  constructor(name: string, password: string) {
    this.email = name;
    this.password = password;
  }

  static from(request: object): LoginRequest {
    const loginRequest = LoginRequestSchema.parse(request);
    const { email, password } = loginRequest;
    return new LoginRequest(email, password);
  }
}
