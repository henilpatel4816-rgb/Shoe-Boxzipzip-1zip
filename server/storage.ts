import { db } from "./db";
import { products, admins, customers, offerConfig, type InsertProduct, type Product, type InsertAdmin, type Admin, type InsertCustomer, type Customer, type OfferConfig, type InsertOfferConfig } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getProducts(category?: string): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  deleteProduct(id: number): Promise<void>;
  getAdminByEmail(email: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;
  getCustomerByPhone(phone: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  getCustomers(): Promise<Customer[]>;
  deleteCustomer(id: number): Promise<void>;
  getOfferConfig(): Promise<OfferConfig | undefined>;
  updateOfferConfig(config: InsertOfferConfig): Promise<OfferConfig>;
}

export class DatabaseStorage implements IStorage {
  async getProducts(category?: string): Promise<Product[]> {
    if (category) {
      return await db.select().from(products).where(eq(products.category, category)).orderBy(desc(products.createdAt));
    }
    return await db.select().from(products).orderBy(desc(products.createdAt));
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(insertProduct).returning();
    return product;
  }

  async deleteProduct(id: number): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async getAdminByEmail(email: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.email, email));
    return admin;
  }

  async createAdmin(admin: InsertAdmin): Promise<Admin> {
    const [createdAdmin] = await db.insert(admins).values(admin).returning();
    return createdAdmin;
  }

  async getCustomerByPhone(phone: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.phone, phone));
    return customer;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [createdCustomer] = await db.insert(customers).values(customer).returning();
    return createdCustomer;
  }

  async getCustomers(): Promise<Customer[]> {
    return await db.select().from(customers).orderBy(desc(customers.createdAt));
  }

  async deleteCustomer(id: number): Promise<void> {
    await db.delete(customers).where(eq(customers.id, id));
  }

  async getOfferConfig(): Promise<OfferConfig | undefined> {
    const [config] = await db.select().from(offerConfig).limit(1);
    return config;
  }

  async updateOfferConfig(config: InsertOfferConfig): Promise<OfferConfig> {
    const existing = await this.getOfferConfig();
    if (existing) {
      const [updated] = await db.update(offerConfig).set({ ...config, updatedAt: new Date() }).where(eq(offerConfig.id, existing.id)).returning();
      return updated;
    }
    const [created] = await db.insert(offerConfig).values(config).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
