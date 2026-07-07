// ============================================================================
// User Roles
// ============================================================================

export type UserRole = "ADMIN" | "CUSTOMER" | "CRAFTSMAN";

// ============================================================================
// Role Helpers
// ============================================================================

export function isAdmin(role: UserRole): boolean {
  return role === "ADMIN";
}

export function isCustomer(role: UserRole): boolean {
  return role === "CUSTOMER";
}

export function isCraftsman(role: UserRole): boolean {
  return role === "CRAFTSMAN";
}

// ============================================================================
// Generic Role Matcher
// ============================================================================

function hasAnyRole(role: UserRole, allowed: UserRole[]): boolean {
  return allowed.includes(role);
}

// ============================================================================
// Permissions
// ============================================================================

export function canManageUsers(role: UserRole): boolean {
  return hasAnyRole(role, ["ADMIN"]);
}

export function canManageCategories(role: UserRole): boolean {
  return hasAnyRole(role, ["ADMIN"]);
}

export function canManageCountries(role: UserRole): boolean {
  return hasAnyRole(role, ["ADMIN"]);
}

export function canManageCities(role: UserRole): boolean {
  return hasAnyRole(role, ["ADMIN"]);
}

export function canManageServices(role: UserRole): boolean {
  return hasAnyRole(role, ["ADMIN", "CRAFTSMAN"]);
}

export function canManageBookings(role: UserRole): boolean {
  return hasAnyRole(role, ["ADMIN", "CRAFTSMAN"]);
}

export function canWriteReview(role: UserRole): boolean {
  return hasAnyRole(role, ["CUSTOMER"]);
}

// متاحة حالياً لكل الأدوار — موجودة كدالة لسهولة التقييد لاحقاً لو تغيّرت المتطلبات
export function canUseChat(role: UserRole): boolean {
  return hasAnyRole(role, ["ADMIN", "CUSTOMER", "CRAFTSMAN"]);
}

export function canUploadFiles(role: UserRole): boolean {
  return hasAnyRole(role, ["ADMIN", "CUSTOMER", "CRAFTSMAN"]);
}
