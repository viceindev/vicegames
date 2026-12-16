import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { catalogService, useCatalogSnapshot } from '../services/catalogService';
import {
  addCartEntry,
  removeCartEntry,
  resolveCartSnapshot,
  sanitizeStoredCartEntries,
  updateCartEntryQuantity,
  type CartSnapshot,
  type StoredCartEntry,
} from '../utils/cartLogic';

const CART_STORAGE_KEY = 'vice_cart_v1';

export interface CartToastMessage {
  id: number;
  productId: string;
  variantId: string;
  quantity: number;
  title: string;
  detail: string;
}

interface CartContextValue extends CartSnapshot {
  addItem: (productId: string, variantId: string, quantity?: number) => boolean;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
  toast: CartToastMessage | null;
  dismissToast: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadStoredCart(): StoredCartEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return sanitizeStoredCartEntries(parsed);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const catalogSnapshot = useCatalogSnapshot();
  const [entries, setEntries] = useState<StoredCartEntry[]>(() => loadStoredCart());
  const [toast, setToast] = useState<CartToastMessage | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignora fallos de cuota o modo privado sin romper la experiencia
    }
  }, [entries]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const snapshot = useMemo(
    () => resolveCartSnapshot(entries, (id) => catalogService.getProductById(id)),
    [entries, catalogSnapshot],
  );

  const addItem = useCallback(
    (productId: string, variantId: string, quantity = 1): boolean => {
      const product = catalogService.getProductById(productId);
      const variant = product?.variants.find(
        (candidate) => candidate.isActive && candidate.id === variantId,
      );
      if (!product || !variant) return false;

      setEntries((prev) => addCartEntry(prev, productId, variantId, quantity));
      setToast({
        id: Date.now(),
        productId,
        variantId,
        quantity,
        title: 'Agregado al carrito',
        detail: `${product.name} · ${variant.name} (×${quantity})`,
      });
      return true;
    },
    [],
  );

  const updateQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      setEntries((prev) => updateCartEntryQuantity(prev, productId, variantId, quantity));
    },
    [],
  );

  const removeItem = useCallback((productId: string, variantId: string) => {
    setEntries((prev) => removeCartEntry(prev, productId, variantId));
  }, []);

  const clearCart = useCallback(() => {
    setEntries([]);
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      ...snapshot,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      toast,
      dismissToast,
    }),
    [snapshot, addItem, updateQuantity, removeItem, clearCart, toast, dismissToast],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart debe utilizarse dentro de CartProvider');
  }
  return ctx;
}
