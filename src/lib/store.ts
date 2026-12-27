import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { INITIAL_COURSES, type Course, computePriceBreakdown } from "./courses";

export interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: "trainee" | "admin";
  createdAt: string;
}

export type PublicUser = Omit<StoredUser, "passwordHash">;

export interface EnrollmentRecord {
  id: string;
  reference: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  instructor: string;
  nextDate: string;
  location: string;
  imageUrl: string;
  amountSar: number;
  baseSar: number;
  vatSar: number;
  method: "card" | "apple_pay" | "bank_transfer";
  methodLabel: string;
  status: "confirmed";
  userName: string;
  userEmail: string;
  paidAt: string;
}

interface DatabaseShape {
  users: StoredUser[];
  enrollments: EnrollmentRecord[];
  courseSeats: Record<string, number>;
}

// On serverless platforms like Vercel, /var/task is read-only; use os.tmpdir() (/tmp)
// and an in-memory fallback so read requests never fail with EROFS.
// For permanent production persistence, switch to PostgreSQL via prisma/schema.prisma.
const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), "nabd-cpr-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");
const SESSION_SECRET =
  process.env.SESSION_SECRET || "nabd-cpr-dev-secret-change-in-production-2026";
export const SESSION_COOKIE_NAME = "nabd_session";

const globalForDb = globalThis as typeof globalThis & {
  __nabdCprDb?: DatabaseShape;
};

function createSeedDb(): DatabaseShape {
  const initialSeats: Record<string, number> = {};
  for (const c of INITIAL_COURSES) {
    initialSeats[c.id] = c.seatsLeft;
  }
  return {
    users: [],
    enrollments: [],
    courseSeats: initialSeats,
  };
}

function hydrateSeats(db: DatabaseShape): DatabaseShape {
  if (!db.users) db.users = [];
  if (!db.enrollments) db.enrollments = [];
  if (!db.courseSeats) db.courseSeats = {};
  for (const c of INITIAL_COURSES) {
    if (typeof db.courseSeats[c.id] !== "number") {
      db.courseSeats[c.id] = c.seatsLeft;
    }
  }
  return db;
}

function ensureDb(): DatabaseShape {
  if (globalForDb.__nabdCprDb) {
    return hydrateSeats(globalForDb.__nabdCprDb);
  }
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, "utf8");
      const parsed = hydrateSeats(JSON.parse(raw) as DatabaseShape);
      globalForDb.__nabdCprDb = parsed;
      return parsed;
    }
  } catch {
    // Ignore read errors and fall back to seeded in-memory state.
  }
  const seed = createSeedDb();
  globalForDb.__nabdCprDb = seed;
  return seed;
}

function writeDb(db: DatabaseShape) {
  globalForDb.__nabdCprDb = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Keep data in memory if the runtime filesystem is read-only.
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof parsed.uid === "string" ? parsed.uid : null;
  } catch {
    return null;
  }
}

export function toPublicUser(user: StoredUser): PublicUser {
  const { passwordHash: _removed, ...rest } = user;
  void _removed;
  return rest;
}

export function listCoursesWithSeats(category?: string, query?: string): Course[] {
  const db = ensureDb();
  const q = (query || "").trim().toLowerCase();
  return INITIAL_COURSES.map((c) => ({
    ...c,
    seatsLeft:
      typeof db.courseSeats[c.id] === "number" ? db.courseSeats[c.id] : c.seatsLeft,
  })).filter((c) => {
    const matchCat = !category || category === "الكل" || c.category === category;
    const matchQ =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.summary.toLowerCase().includes(q) ||
      c.instructor.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
}

export function getCourseWithSeats(id: string): Course | null {
  const db = ensureDb();
  const base = INITIAL_COURSES.find((c) => c.id === id);
  if (!base) return null;
  return {
    ...base,
    seatsLeft:
      typeof db.courseSeats[base.id] === "number"
        ? db.courseSeats[base.id]
        : base.seatsLeft,
  };
}

export function registerUser(input: {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
}): { user?: PublicUser; error?: string } {
  const db = ensureDb();
  const normalizedEmail = input.email.trim().toLowerCase();
  if (db.users.some((u) => u.email === normalizedEmail)) {
    return { error: "يوجد حساب مسجل بهذا البريد الإلكتروني بالفعل." };
  }
  const user: StoredUser = {
    id: crypto.randomUUID(),
    fullName: input.fullName.trim(),
    email: normalizedEmail,
    phone: (input.phone || "").trim(),
    passwordHash: hashPassword(input.password),
    role: "trainee",
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDb(db);
  return { user: toPublicUser(user) };
}

export function authenticateUser(
  email: string,
  password: string
): { user?: PublicUser; error?: string } {
  const db = ensureDb();
  const normalizedEmail = email.trim().toLowerCase();
  const found = db.users.find((u) => u.email === normalizedEmail);
  if (!found || !verifyPassword(password, found.passwordHash)) {
    return { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." };
  }
  return { user: toPublicUser(found) };
}

export function findUserById(id: string): PublicUser | null {
  const db = ensureDb();
  const found = db.users.find((u) => u.id === id);
  return found ? toPublicUser(found) : null;
}

export function getUserEnrollments(userId: string): EnrollmentRecord[] {
  const db = ensureDb();
  return db.enrollments
    .filter((e) => e.userId === userId)
    .sort((a, b) => (a.paidAt < b.paidAt ? 1 : -1));
}

const METHOD_LABELS: Record<EnrollmentRecord["method"], string> = {
  card: "بطاقة مدى / ائتمان",
  apple_pay: "Apple Pay",
  bank_transfer: "تحويل بنكي",
};

export function createEnrollment(input: {
  userId: string;
  courseId: string;
  method: EnrollmentRecord["method"];
}): { enrollment?: EnrollmentRecord; error?: string } {
  const db = ensureDb();
  const user = db.users.find((u) => u.id === input.userId);
  if (!user) return { error: "المستخدم غير موجود." };

  const course = INITIAL_COURSES.find((c) => c.id === input.courseId);
  if (!course) return { error: "الدورة المطلوبة غير موجودة." };

  const existing = db.enrollments.find(
    (e) => e.userId === user.id && e.courseId === course.id
  );
  if (existing) {
    return { enrollment: existing };
  }

  const seatsLeft =
    typeof db.courseSeats[course.id] === "number"
      ? db.courseSeats[course.id]
      : course.seatsLeft;
  if (seatsLeft <= 0) {
    return { error: "عذراً، اكتملت جميع المقاعد المتاحة في هذه الدورة." };
  }

  const breakdown = computePriceBreakdown(course.priceSar);
  const reference = `CPR-${new Date().getFullYear()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

  const enrollment: EnrollmentRecord = {
    id: crypto.randomUUID(),
    reference,
    userId: user.id,
    courseId: course.id,
    courseTitle: course.title,
    instructor: course.instructor,
    nextDate: course.nextDate,
    location: course.location,
    imageUrl: course.imageUrl,
    amountSar: breakdown.total,
    baseSar: breakdown.base,
    vatSar: breakdown.vat,
    method: input.method,
    methodLabel: METHOD_LABELS[input.method],
    status: "confirmed",
    userName: user.fullName,
    userEmail: user.email,
    paidAt: new Date().toISOString(),
  };

  db.enrollments.unshift(enrollment);
  db.courseSeats[course.id] = Math.max(0, seatsLeft - 1);
  writeDb(db);
  return { enrollment };
}
