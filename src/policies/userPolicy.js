// src/policies/userPolicy.js

/**
 * canViewAllUsers:
 * - Owner: lihat hanya akun admin
 * - Admin: lihat hanya akun user
 * - User biasa: tidak boleh
 */
export function canViewAllUsers(currentUserRole) {
  return currentUserRole === "owner" || currentUserRole === "admin";
}

/**
 * canViewUser:
 * - selalu boleh melihat profil sendiri
 * - Owner: hanya melihat detail akun admin
 * - Admin: hanya melihat detail akun user
 */
export function canViewUser(currentUser, targetUser) {
  // 1) self‐view
  if (currentUser.id === targetUser.id) return true;
  // 2) owner → lihat admin
  if (currentUser.role === "owner") return targetUser.role === "admin";
  // 3) admin → lihat user
  if (currentUser.role === "admin") return targetUser.role === "user";
  return false;
}

/**
 * canDeleteUser:
 * - Owner: hanya boleh menghapus akun admin
 * - Admin: hanya boleh menghapus akun user
 * - User: tidak boleh
 */
export function canDeleteUser(currentUser, targetUser) {
  // self‐delete tidak diizinkan
  if (currentUser.role === "owner") return targetUser.role === "admin";
  if (currentUser.role === "admin") return targetUser.role === "user";
  return false;
}

/**
 * canUpdateUser:
 * - Owner, Admin, dan User selalu boleh mengedit profil diri sendiri
 * - Selain itu:
 *   • Owner hanya boleh update akun admin
 *   • Admin hanya boleh update akun user
 */
export function canUpdateUser(currentUser, targetUser) {
  // 1) self‐update
  if (currentUser.id === targetUser.id) {
    return true;
  }
  // 2) owner → update admin
  if (currentUser.role === "owner") {
    return targetUser.role === "admin";
  }
  // 3) admin → update user
  if (currentUser.role === "admin") {
    return targetUser.role === "user";
  }
  return false;
}

/**
 * canRegisterUser:
 * - Owner: hanya buat akun admin
 * - Admin: hanya buat akun user
 * - User: tidak boleh
 */
export function canRegisterUser(currentUser, newUserRole) {
  if (!currentUser) return false;
  if (currentUser.role === "owner") {
    return newUserRole === "admin";
  }
  if (currentUser.role === "admin") {
    return newUserRole === "user";
  }
  return false;
}
