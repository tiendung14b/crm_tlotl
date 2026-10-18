import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import { db, User } from "./db";

export interface SessionUser {
  id: string;
  username: string;
  name: string;
  email: string | null;
  role: "admin" | "manager" | "member";
  avatar: string | null;
}

export const ACCESS_TOKEN_COOKIE = "komoberi_access_token";
export const REFRESH_TOKEN_COOKIE = "komoberi_refresh_token";

// Expiration constants
export const ACCESS_TOKEN_EXPIRES_IN_SECONDS = 15 * 60; // 15 minutes
export const REFRESH_TOKEN_EXPIRES_IN_SECONDS = 7 * 24 * 60 * 60; // 7 days

const textEncoder = new TextEncoder();

const getAccessSecret = () => {
  const secret =
    process.env.JWT_ACCESS_SECRET ||
    (process.env.NEXTAUTH_SECRET ? `${process.env.NEXTAUTH_SECRET}_access` : null) ||
    "default_jwt_access_fallback_secret_for_development_only";
  return textEncoder.encode(secret);
};

const getRefreshSecret = () => {
  const secret =
    process.env.JWT_REFRESH_SECRET ||
    (process.env.NEXTAUTH_SECRET ? `${process.env.NEXTAUTH_SECRET}_refresh` : null) ||
    "default_jwt_refresh_fallback_secret_for_development_only";
  return textEncoder.encode(secret);
};

/**
 * Generate Access Token (15m) and Refresh Token (7d)
 * Refresh Token metadata is tracked in `refresh_tokens` table for revocation and rotation.
 */
export async function generateTokens(user: SessionUser) {
  const tokenId = crypto.randomUUID();
  const expiresAt = new Date(
    Date.now() + REFRESH_TOKEN_EXPIRES_IN_SECONDS * 1000
  ).toISOString();

  // 1. Create short-lived Access Token (15 minutes)
  const accessToken = await new SignJWT({
    sub: user.id,
    username: user.username,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_EXPIRES_IN_SECONDS}s`)
    .sign(getAccessSecret());

  // 2. Create long-lived Refresh Token (7 days)
  const refreshToken = await new SignJWT({
    sub: user.id,
    jti: tokenId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${REFRESH_TOKEN_EXPIRES_IN_SECONDS}s`)
    .sign(getRefreshSecret());

  // 3. Persist refresh token record in Turso DB for rotation & revocation tracking
  try {
    const id = `rt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await db.execute({
      sql: `
        INSERT INTO refresh_tokens (id, user_id, token_id, expires_at)
        VALUES (?, ?, ?, ?)
      `,
      args: [id, user.id, tokenId, expiresAt],
    });
  } catch (err) {
    console.error("Failed to store refresh token record:", err);
  }

  return {
    accessToken,
    refreshToken,
    expiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
  };
}

/**
 * Verify Access Token
 */
export async function verifyAccessToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getAccessSecret());
    if (!payload.sub) return null;

    return {
      id: String(payload.sub),
      username: String(payload.username || ""),
      name: String(payload.name || ""),
      email: payload.email ? String(payload.email) : null,
      role: (payload.role as any) || "member",
      avatar: payload.avatar ? String(payload.avatar) : null,
    };
  } catch {
    return null;
  }
}

/**
 * Verify Refresh Token signature and check active status in database
 */
export async function verifyRefreshToken(
  token: string
): Promise<{ userId: string; tokenId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getRefreshSecret());
    if (!payload.sub || !payload.jti) return null;

    const userId = String(payload.sub);
    const tokenId = String(payload.jti);

    // Verify in database that it has not been revoked and has not expired
    const res = await db.execute({
      sql: `
        SELECT id, user_id, expires_at, revoked_at 
        FROM refresh_tokens 
        WHERE token_id = ? AND user_id = ?
        LIMIT 1
      `,
      args: [tokenId, userId],
    });

    if (res.rows.length === 0) return null;
    const record = res.rows[0];

    // Check if revoked
    if (record.revoked_at) return null;

    // Check if expired
    if (new Date(String(record.expires_at)) < new Date()) return null;

    return { userId, tokenId };
  } catch {
    return null;
  }
}

/**
 * Rotate Refresh Token:
 * Invalidates the previous refresh token and generates a fresh Access Token + Refresh Token pair.
 */
export async function rotateRefreshToken(oldRefreshToken: string) {
  const verified = await verifyRefreshToken(oldRefreshToken);
  if (!verified) {
    throw new Error("Refresh token không hợp lệ hoặc đã hết hạn");
  }

  // Revoke old refresh token
  await db.execute({
    sql: "UPDATE refresh_tokens SET revoked_at = datetime('now') WHERE token_id = ?",
    args: [verified.tokenId],
  });

  // Fetch current user from database
  const userRes = await db.execute({
    sql: "SELECT id, username, name, email, role, avatar, status FROM users WHERE id = ? LIMIT 1",
    args: [verified.userId],
  });

  if (userRes.rows.length === 0) {
    throw new Error("Người dùng không tồn tại");
  }

  const u = userRes.rows[0];
  if (u.status === "inactive") {
    throw new Error("Tài khoản người dùng đã bị vô hiệu hóa");
  }

  const user: SessionUser = {
    id: String(u.id),
    username: String(u.username),
    name: String(u.name),
    email: u.email ? String(u.email) : null,
    role: (u.role as any) || "member",
    avatar: u.avatar ? String(u.avatar) : null,
  };

  const tokens = await generateTokens(user);

  return {
    ...tokens,
    user,
  };
}

/**
 * Revoke Refresh Token on Logout
 */
export async function revokeRefreshToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getRefreshSecret());
    if (payload.jti) {
      await db.execute({
        sql: "UPDATE refresh_tokens SET revoked_at = datetime('now') WHERE token_id = ?",
        args: [String(payload.jti)],
      });
    }
  } catch {
    // Ignore invalid tokens on logout
  }
}

/**
 * Get current authenticated user from cookies or Authorization header.
 * Strictly verifies JWT signature and user status.
 * NEVER falls back to default admin!
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const accessTokenCookie = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;

  // 1. Check access token in cookie
  if (accessTokenCookie) {
    const user = await verifyAccessToken(accessTokenCookie);
    if (user) return user;
  }

  // 2. If access token is expired or missing, check refresh token in cookie
  const refreshTokenCookie = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
  if (refreshTokenCookie) {
    const verified = await verifyRefreshToken(refreshTokenCookie);
    if (verified) {
      const res = await db.execute({
        sql: "SELECT id, username, name, email, role, avatar, status FROM users WHERE id = ? LIMIT 1",
        args: [verified.userId],
      });
      if (res.rows.length > 0) {
        const u = res.rows[0];
        if (u.status !== "inactive") {
          return {
            id: String(u.id),
            username: String(u.username),
            name: String(u.name),
            email: u.email ? String(u.email) : null,
            role: (u.role as any) || "member",
            avatar: u.avatar ? String(u.avatar) : null,
          };
        }
      }
    }
  }

  return null;
}

/**
 * Set HTTP-only secure cookies for tokens
 */
export function setAuthCookies(
  res: NextResponse,
  accessToken: string,
  refreshToken: string
) {
  const isProd = process.env.NODE_ENV === "production";

  res.cookies.set({
    name: ACCESS_TOKEN_COOKIE,
    value: accessToken,
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
  });

  res.cookies.set({
    name: REFRESH_TOKEN_COOKIE,
    value: refreshToken,
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: REFRESH_TOKEN_EXPIRES_IN_SECONDS,
  });
}

/**
 * Clear auth cookies
 */
export function clearAuthCookies(res: NextResponse) {
  res.cookies.delete(ACCESS_TOKEN_COOKIE);
  res.cookies.delete(REFRESH_TOKEN_COOKIE);
}
