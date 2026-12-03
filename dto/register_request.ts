import { z } from "zod";

export const RegisterRequestSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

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
