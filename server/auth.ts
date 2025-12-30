import bcrypt from 'bcryptjs';
import { storage } from './storage';

const SALT_ROUNDS = 10;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export async function authenticateAdmin(email: string, password: string) {
  const admin = await storage.getAdminByEmail(email);
  if (!admin) return null;
  const isValid = await comparePassword(password, admin.password);
  return isValid ? { id: admin.id, email: admin.email } : null;
}

export async function authenticateCustomer(phone: string, password: string) {
  const customer = await storage.getCustomerByPhone(phone);
  if (!customer) return null;
  const isValid = await comparePassword(password, customer.password);
  return isValid ? { id: customer.id, phone: customer.phone, name: customer.name } : null;
}
