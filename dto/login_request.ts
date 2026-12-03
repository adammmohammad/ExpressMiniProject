import { z } from "zod";

export const LoginRequestSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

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