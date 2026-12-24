import { Role } from "@prisma/client";
import type { DefaultSession } from "next-auth";
import type { JWT as DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      phone: string | null;
      phoneVerified: boolean;
      username?: string | null;
      role: Role;
      locale?: string;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    phone: string | null;
    phoneVerified: boolean;
    username?: string | null;
    role: Role;
    locale?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    phone: string | null;
    phoneVerified: boolean;
    username?: string | null;
    role: Role;
    locale?: string;
  }
}
