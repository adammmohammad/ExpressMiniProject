import { RegisterRequestSchema } from "@/schemas/register.schema.js";

export class RegisterRequest {
  name: string;
  email: string;
  password: string;

  constructor(name: string, email: string, password: string) {
    this.name = name;
    this.email = email;
    this.password = password;
  }

  static from(request: object): RegisterRequest {
    const registerRequest = RegisterRequestSchema.parse(request);
    const { name, email, password } = registerRequest;
    return new RegisterRequest(name, email, password);
  }
}
