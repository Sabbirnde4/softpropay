export interface ProductPackage {
  id: string;
  name: string;
  duration: string;
  price: number;
  originalPrice?: number;
  description?: string;
  accountType?: "shared" | "personal";
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  brand: string;
  category: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  logo: string;
  images?: string[];
  startingPrice: number;
  originalPrice?: number;
  currency: string;
  discountPercentage?: number;
  packages: ProductPackage[];
  supportedDevices: string[];
  region: string;
  licenseType: string;
  deliveryMethod: string[];
  deliveryTime: string;
  availability: "in_stock" | "limited" | "out_of_stock";
  rating: number;
  reviewCount: number;
  features: string[];
  requirements: string[];
  activationSteps: string[];
  restrictions?: string[];
  refundPolicy: string;
  replacementPolicy: string;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isVerified?: boolean;
  isInstantDelivery?: boolean;
  badge?: string;
  /** Latest change to the product or its packages (ISO); shown as "last checked". */
  updatedAt?: string;
}

export interface ProductCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: "bkash" | "nagad" | "rocket" | "bank" | "other";
  number: string;
  accountType: string;
  accountHolder: string;
  instructions: string[];
  isActive: boolean;
  color: string;
  logo?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  productSlug: string;
  title: string;
  brand: string;
  logo: string;
  packageId: string;
  packageName: string;
  duration: string;
  quantity: number;
  price: number;
}

export interface CustomerInfo {
  fullName: string;
  phone: string;
  email: string;
  preferredContact: "whatsapp" | "telegram";
  deliveryMethod: "whatsapp" | "telegram" | "email";
  note?: string;
}

export interface FAQ {
  id: string;
  category: string;
  question: string;
  answer: string;
}
