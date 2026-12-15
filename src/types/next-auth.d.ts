import { Role } from "@prisma/client";
import type { DefaultSession } from "next-auth";
import type { JWT as DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      phone: string;
      username?: string | null;
      role: Role;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    name?: string | null;
    phone: string;
    username?: string | null;
    role: Role;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    phone: string;
    username?: string | null;
    role: Role;
  }
}
