import bcrypt from "bcryptjs";

/**
 * عدد جولات التشفير
 * كلما زاد الرقم زادت الحماية، لكن يزداد وقت التشفير.
 */
const SALT_ROUNDS = 12;

/**
 * تشفير كلمة المرور قبل حفظها في قاعدة البيانات
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * التحقق من كلمة المرور عند تسجيل الدخول
 */
export async function comparePassword(
  password: string,
  hashedPassword: string,
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}
