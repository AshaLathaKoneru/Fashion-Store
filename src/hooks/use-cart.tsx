import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  size: string | null;
  color: string | null;
  quantity: number;
  slug: string;
}

export interface Coupon {
  code: string;
  discountPercent: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string, size: string | null, color: string | null) => void;
  updateQuantity: (id: string, size: string | null, color: string | null, quantity: number) => void;
  clearCart: () => void;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  coupon: Coupon | null;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  discountAmount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  // Hydration safety: only read from localStorage once the component is mounted on the client
  useEffect(() => {
    setIsMounted(true);
    const savedCart = localStorage.getItem("fashion_cart");
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to parse cart", e);
      }
    }
    const savedCoupon = localStorage.getItem("fashion_coupon");
    if (savedCoupon) {
      try {
        setCoupon(JSON.parse(savedCoupon));
      } catch (e) {
        console.error("Failed to parse coupon", e);
      }
    }
  }, []);

  // Save to localStorage whenever cart state changes
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem("fashion_cart", JSON.stringify(items));
    }
  }, [items, isMounted]);

  useEffect(() => {
    if (isMounted) {
      if (coupon) {
        localStorage.setItem("fashion_coupon", JSON.stringify(coupon));
      } else {
        localStorage.removeItem("fashion_coupon");
      }
    }
  }, [coupon, isMounted]);

  const addToCart = (newItem: Omit<CartItem, "quantity">) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.id === newItem.id && i.size === newItem.size && i.color === newItem.color
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      }

      return [...prev, { ...newItem, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string, size: string | null, color: string | null) => {
    setItems((prev) => prev.filter((i) => !(i.id === id && i.size === size && i.color === color)));
  };

  const updateQuantity = (
    id: string,
    size: string | null,
    color: string | null,
    quantity: number
  ) => {
    if (quantity <= 0) {
      removeFromCart(id, size, color);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.id === id && i.size === size && i.color === color ? { ...i, quantity } : i
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    setCoupon(null);
  };

  const applyCoupon = (code: string): boolean => {
    const cleanCode = code.trim().toUpperCase();
    if (cleanCode === "FESTIVE20") {
      setCoupon({ code: "FESTIVE20", discountPercent: 20 });
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  const subtotal = items.reduce((sum, item) => sum + item.price * 84 * item.quantity, 0);
  const discountAmount = coupon ? (subtotal * coupon.discountPercent) / 100 : 0;
  const taxableSubtotal = Math.max(0, subtotal - discountAmount);

  // Free shipping over ₹4,999
  const shipping = taxableSubtotal >= 4999 || taxableSubtotal === 0 ? 0 : 250;
  const tax = Math.round(taxableSubtotal * 0.08);
  const total = taxableSubtotal + shipping + tax;

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        subtotal,
        shipping,
        tax,
        total,
        coupon,
        applyCoupon,
        removeCoupon,
        discountAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
