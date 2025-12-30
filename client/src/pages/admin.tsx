import { useProducts, useCreateProduct, useDeleteProduct } from "@/hooks/use-products";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProductSchema, type InsertProduct } from "@shared/schema";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Trash2, Plus, Loader2, Upload, LogOut, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Switch } from "@/components/ui/switch";

export default function Admin() {
  const { data: products, isLoading: isProductsLoading } = useProducts();
  const createProduct = useCreateProduct();
  const deleteProduct = useDeleteProduct();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [mainImageUrl, setMainImageUrl] = useState("");
  const [customers, setCustomers] = useState<any[]>([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  const [offerConfig, setOfferConfig] = useState({ isEnabled: false, message: "", endTime: "" });
  const [isUpdatingOffer, setIsUpdatingOffer] = useState(false);

  useEffect(() => {
    checkAuth();
    loadCustomers();
    loadOfferConfig();
  }, []);

  const loadOfferConfig = async () => {
    try {
      const res = await fetch("/api/offer-config", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setOfferConfig({
          isEnabled: data.isEnabled || false,
          message: data.message || "",
          endTime: data.endTime ? new Date(data.endTime).toISOString().slice(0, 16) : ""
        });
      }
    } catch (err) {
      console.error("Failed to load offer config", err);
    }
  };

  const handleUpdateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsUpdatingOffer(true);
      const res = await fetch("/api/offer-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...offerConfig,
          endTime: offerConfig.endTime ? new Date(offerConfig.endTime).toISOString() : null
        }),
        credentials: "include"
      });
      if (res.ok) {
        toast({ title: "Success", description: "Offer configuration updated" });
      } else {
        const errorData = await res.json();
        toast({ title: "Error", description: errorData.message || "Failed to update offer", variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error", description: "Update failed", variant: "destructive" });
    } finally {
      setIsUpdatingOffer(false);
    }
  };

  const checkAuth = async () => {
    const res = await fetch("/api/admin/session", { credentials: "include" });
    if (!res.ok) {
      navigate("/admin-login");
    }
  };

  const loadCustomers = async () => {
    try {
      setIsLoadingCustomers(true);
      const res = await fetch("/api/customers", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (err) {
      console.error("Failed to load customers", err);
    } finally {
      setIsLoadingCustomers(false);
    }
  };

  const formSchema = insertProductSchema.extend({
    imagesString: z.string().optional(),
    price: z.coerce.number().min(1, "Price must be positive"),
    discount: z.coerce.number().min(0).max(100, "Discount must be 0-100%"),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      discount: 0,
      category: "sneakers",
      mainImage: "",
      imagesString: "",
      images: [],
    },
  });

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>, isMainImage: boolean) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include"
      });

      if (!res.ok) {
        toast({ title: "Error", description: "Failed to upload image", variant: "destructive" });
        return;
      }

      const { url } = await res.json();
      if (isMainImage) {
        setMainImageUrl(url);
        form.setValue("mainImage", url);
      } else {
        const newImages = [...uploadedImages, url];
        setUploadedImages(newImages);
        form.setValue("imagesString", newImages.join(", "));
      }
      
      toast({ title: "Success", description: "Image uploaded!" });
    } catch (err) {
      toast({ title: "Error", description: "Upload failed", variant: "destructive" });
    }
  }

  async function onSubmit(data: z.infer<typeof formSchema>) {
    try {
      const imagesArray = uploadedImages.length > 0 ? uploadedImages : (data.imagesString 
        ? data.imagesString.split(',').map(s => s.trim()).filter(Boolean)
        : []);
        
      const payload: InsertProduct = {
        name: data.name,
        description: data.description,
        price: data.price,
        discount: data.discount,
        category: data.category,
        mainImage: mainImageUrl || data.mainImage,
        images: imagesArray.slice(0, 4),
      };

      await createProduct.mutateAsync(payload);
      
      toast({
        title: "Success",
        description: "Product created successfully",
      });
      setIsDialogOpen(false);
      form.reset();
      setMainImageUrl("");
      setUploadedImages([]);
    } catch (error) {
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  }

  async function handleDeleteProduct(id: number) {
    if (confirm("Delete this product?")) {
      try {
        await deleteProduct.mutateAsync(id);
        toast({ title: "Deleted", description: "Product removed" });
      } catch (error) {
        toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
      }
    }
  }

  async function handleDeleteCustomer(id: number) {
    if (confirm("Delete this customer?")) {
      try {
        const res = await fetch(`/api/customers/${id}`, { method: "DELETE", credentials: "include" });
        if (res.ok) {
          setCustomers(customers.filter(c => c.id !== id));
          toast({ title: "Deleted", description: "Customer removed" });
        }
      } catch (error) {
        toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
      }
    }
  }

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    navigate("/admin-login");
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-4xl font-display font-bold uppercase">Admin Panel</h1>
        <Button onClick={handleLogout} variant="ghost" className="text-white/50 hover:text-red-500">
          <LogOut className="mr-2 h-4 w-4" /> Logout
        </Button>
      </div>

      <Tabs defaultValue="products" className="space-y-6">
        <TabsList className="bg-card border border-white/10">
          <TabsTrigger value="products" className="text-white">Products</TabsTrigger>
          <TabsTrigger value="customers" className="text-white">Customers</TabsTrigger>
          <TabsTrigger value="offers" className="text-white">Offers</TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Manage Products</h2>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-red-600 text-white font-bold uppercase">
                  <Plus className="mr-2 h-4 w-4" /> Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="max-h-[90vh] overflow-y-auto bg-card border-white/10 text-white">
                <DialogHeader>
                  <DialogTitle className="font-display font-bold text-2xl uppercase">Add New Product</DialogTitle>
                </DialogHeader>
                
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Product Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Nike Air Max" {...field} className="bg-background border-white/10" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Price (INR)</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="9999" {...field} className="bg-background border-white/10" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="discount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Discount (%)</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="0" min="0" max="100" {...field} className="bg-background border-white/10" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-background border-white/10">
                                  <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-card border-white/10 text-white">
                                <SelectItem value="sneakers">Sneakers</SelectItem>
                                <SelectItem value="formal">Formal</SelectItem>
                                <SelectItem value="sliders">Sliders</SelectItem>
                                <SelectItem value="crocs">Crocs</SelectItem>
                                <SelectItem value="sports">Sports</SelectItem>
                                <SelectItem value="offer">Offer</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Product details..." {...field} className="bg-background border-white/10 min-h-[100px]" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormItem>
                      <FormLabel>Main Image (Upload or URL)</FormLabel>
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUpload(e, true)}
                            className="bg-background border-white/10 flex-1"
                          />
                          <Button type="button" variant="outline" className="border-white/10">
                            <Upload className="h-4 w-4" />
                          </Button>
                        </div>
                        {mainImageUrl && (
                          <div className="text-sm text-white/50">✓ Uploaded: {mainImageUrl}</div>
                        )}
                        <p className="text-xs text-white/40">Or paste URL below:</p>
                        <FormField
                          control={form.control}
                          name="mainImage"
                          render={({ field }) => (
                            <Input placeholder="https://..." {...field} className="bg-background border-white/10" />
                          )}
                        />
                      </div>
                    </FormItem>

                    <FormItem>
                      <FormLabel>Additional Images (Upload - Max 4)</FormLabel>
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUpload(e, false)}
                            className="bg-background border-white/10 flex-1"
                          />
                          <Button type="button" variant="outline" className="border-white/10">
                            <Upload className="h-4 w-4" />
                          </Button>
                        </div>
                        {uploadedImages.length > 0 && (
                          <div className="space-y-1 text-sm text-white/50">
                            {uploadedImages.map((img, i) => (
                              <div key={i}>✓ Image {i + 1}: {img}</div>
                            ))}
                          </div>
                        )}
                      </div>
                    </FormItem>

                    <Button 
                      type="submit" 
                      disabled={createProduct.isPending}
                      className="w-full bg-primary hover:bg-red-600 font-bold uppercase"
                    >
                      {createProduct.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Create Product
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {isProductsLoading ? (
            <div className="text-center py-20"><Loader2 className="animate-spin inline w-8 h-8 text-primary" /></div>
          ) : (
            <div className="rounded-md border border-white/10 overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-card border-b border-white/10 text-white/60 font-display uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Image</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Discount</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {products?.map((product) => (
                    <tr key={product.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="w-12 h-12 rounded bg-white/10 overflow-hidden">
                          <img src={product.mainImage} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                      </td>
                      <td className="p-4 font-bold">{product.name}</td>
                      <td className="p-4 uppercase text-xs tracking-wider">{product.category}</td>
                      <td className="p-4">₹{product.price}</td>
                      <td className="p-4">{product.discount}%</td>
                      <td className="p-4 text-right">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-white/50 hover:text-red-500 hover:bg-transparent"
                        >
                          <Trash2 className="w-5 h-5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {products?.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-white/40">No products found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="customers">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Customer Details</h2>
            <Button onClick={loadCustomers} variant="outline" className="border-white/10">
              Refresh
            </Button>
          </div>

          {isLoadingCustomers ? (
            <div className="text-center py-20"><Loader2 className="animate-spin inline w-8 h-8 text-primary" /></div>
          ) : (
            <div className="rounded-md border border-white/10 overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-card border-b border-white/10 text-white/60 font-display uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Phone</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Address</th>
                    <th className="p-4">Joined</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {customers?.map((customer) => (
                    <tr key={customer.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 font-bold">{customer.name}</td>
                      <td className="p-4">{customer.phone}</td>
                      <td className="p-4 text-white/70">{customer.email || "-"}</td>
                      <td className="p-4 text-white/70 max-w-xs truncate">{customer.address || "-"}</td>
                      <td className="p-4 text-xs text-white/50">{new Date(customer.createdAt).toLocaleDateString()}</td>
                      <td className="p-4 text-right">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDeleteCustomer(customer.id)}
                          className="text-white/50 hover:text-red-500 hover:bg-transparent"
                        >
                          <Trash2 className="w-5 h-5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {customers?.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-white/40">No customers yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="offers">
          <Card className="bg-card border-white/10 text-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" /> Offer Timer Configuration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateOffer} className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                  <div>
                    <h3 className="font-bold">Enable Offer Popup</h3>
                    <p className="text-sm text-white/50">Show the countdown timer on the homepage</p>
                  </div>
                  <Switch 
                    checked={offerConfig.isEnabled} 
                    onCheckedChange={(checked) => setOfferConfig({...offerConfig, isEnabled: checked})} 
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Offer Message</label>
                  <Input 
                    placeholder="New Year Sale! Get 50% Off" 
                    value={offerConfig.message}
                    onChange={(e) => setOfferConfig({...offerConfig, message: e.target.value})}
                    className="bg-background border-white/10"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">End Date & Time</label>
                  <Input 
                    type="datetime-local" 
                    value={offerConfig.endTime}
                    onChange={(e) => setOfferConfig({...offerConfig, endTime: e.target.value})}
                    className="bg-background border-white/10"
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={isUpdatingOffer}
                  className="w-full bg-primary hover:bg-red-600 font-bold uppercase"
                >
                  {isUpdatingOffer && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Configuration
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
