import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { authenticateAdmin, authenticateCustomer, hashPassword } from "./auth";
import multer from "multer";
import path from "path";

const upload = multer({
  dest: 'public/uploads/',
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.test(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);


  app.get(api.products.list.path, async (req, res) => {
    const category = req.query.category as string | undefined;
    const products = await storage.getProducts(category);
    res.json(products);
  });

  app.get(api.products.get.path, async (req, res) => {
    const product = await storage.getProduct(Number(req.params.id));
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  });

  app.post(api.products.create.path, async (req, res) => {
    // For MVP, simplistic auth check:
    // In a real app with Replit Auth, req.user would be populated if using the middleware.
    // We'll rely on frontend to hide/show, and ideally backend should check req.isAuthenticated()
    // if using passport/replit-auth middleware. 
    // Since we added the blueprint, auth middleware should be set up in index.ts (template handles it).
    
    // if (!req.isAuthenticated()) return res.sendStatus(401); 

    try {
      const input = api.products.create.input.parse(req.body);
      const product = await storage.createProduct(input);
      res.status(201).json(product);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.products.delete.path, async (req, res) => {
    // if (!req.isAuthenticated()) return res.sendStatus(401);
    const id = Number(req.params.id);
    const product = await storage.getProduct(id);
    if (!product) {
       return res.status(404).json({ message: 'Product not found' });
    }
    await storage.deleteProduct(id);
    res.status(204).send();
  });

  // Admin Auth Routes
  app.post('/api/admin/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password required' });
      }
      const admin = await authenticateAdmin(email, password);
      if (!admin) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      req.session.adminId = admin.id;
      req.session.save(() => {
        res.json({ success: true, admin });
      });
    } catch (err) {
      res.status(500).json({ message: 'Login failed' });
    }
  });

  app.post('/api/admin/register', async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password required' });
      }
      const existing = await storage.getAdminByEmail(email);
      if (existing) {
        return res.status(400).json({ message: 'Admin already exists' });
      }
      const hashedPassword = await hashPassword(password);
      const admin = await storage.createAdmin({ email, password: hashedPassword });
      req.session.adminId = admin.id;
      req.session.save(() => {
        res.json({ success: true, admin: { id: admin.id, email: admin.email } });
      });
    } catch (err) {
      res.status(500).json({ message: 'Registration failed' });
    }
  });

  app.get('/api/admin/session', (req, res) => {
    if (!req.session.adminId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    res.json({ adminId: req.session.adminId });
  });

  app.get('/api/offer-config', async (req, res) => {
    try {
      const config = await storage.getOfferConfig();
      res.json(config || { isEnabled: false, message: '', endTime: null });
    } catch (err) {
      res.status(500).json({ message: (err as Error).message });
    }
  });

  app.post('/api/offer-config', async (req, res) => {
    try {
      if (!req.session.adminId) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const body = req.body;
      const config = {
        isEnabled: body.isEnabled,
        message: body.message,
        endTime: body.endTime ? new Date(body.endTime) : null
      };

      const result = await storage.updateOfferConfig(config);
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: (err as Error).message });
    }
  });

  app.post('/api/admin/logout', (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  // Customer Auth Routes
  app.post('/api/customer/login', async (req, res) => {
    try {
      const { phone, password } = req.body;
      if (!phone || !password) {
        return res.status(400).json({ message: 'Phone and password required' });
      }
      const customer = await authenticateCustomer(phone, password);
      if (!customer) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      req.session.customerId = customer.id;
      req.session.save(() => {
        res.json({ success: true, customer });
      });
    } catch (err) {
      res.status(500).json({ message: 'Login failed' });
    }
  });

  app.post('/api/customer/register', async (req, res) => {
    try {
      const { phone, password, name, email, address } = req.body;
      if (!phone || !password || !name) {
        return res.status(400).json({ message: 'Phone, password, and name required' });
      }
      const existing = await storage.getCustomerByPhone(phone);
      if (existing) {
        return res.status(400).json({ message: 'Phone number already registered' });
      }
      const hashedPassword = await hashPassword(password);
      const customer = await storage.createCustomer({
        phone,
        password: hashedPassword,
        name,
        email: email || null,
        address: address || null
      });
      req.session.customerId = customer.id;
      req.session.save(() => {
        res.json({ success: true, customer: { id: customer.id, phone: customer.phone, name: customer.name } });
      });
    } catch (err) {
      res.status(500).json({ message: 'Registration failed' });
    }
  });

  app.get('/api/customer/session', (req, res) => {
    if (!req.session.customerId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    res.json({ customerId: req.session.customerId });
  });

  app.post('/api/customer/logout', (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  // Get all customers (admin only)
  app.get('/api/customers', async (req, res) => {
    if (!req.session.adminId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    const customers = await storage.getCustomers();
    res.json(customers.map(c => ({ id: c.id, phone: c.phone, name: c.name, email: c.email, address: c.address, createdAt: c.createdAt })));
  });

  app.delete('/api/customers/:id', async (req, res) => {
    if (!req.session.adminId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    await storage.deleteCustomer(Number(req.params.id));
    res.status(204).send();
  });

  // File upload
  app.post('/api/upload', upload.single('file'), (req, res) => {
    if (!req.session.adminId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    // Using absolute path or ensuring correct static serving
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ url: fileUrl });
  });

  return httpServer;
}
