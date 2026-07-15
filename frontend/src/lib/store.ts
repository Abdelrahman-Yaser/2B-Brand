import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { cartApi, authApi } from '../assest/api';

// Auth Store
interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,
      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const res = await authApi.login({ email, password });
          const { user, token } = res.data;
          localStorage.setItem('2B_token', token);
          set({ user, token, isLoading: false });
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },
      register: async (data) => {
        set({ isLoading: true });
        try {
          const res = await authApi.register(data);
          const { user, token } = res.data;
          localStorage.setItem('2B_token', token);
          set({ user, token, isLoading: false });
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },
      logout: () => {
        localStorage.removeItem('2B_token');
        set({ user: null, token: null });
      },
    }),
    { name: '2B_auth', partialize: (state) => ({ user: state.user, token: state.token }) }
  )
);

// Cart Store
interface CartItem {
  id: string;
  productId: string;
  productNameAr: string;
  productNameEn: string;
  productImage: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
}

interface AddCartItemInput {
  productId: string;
  productNameAr?: string; // ignored by server — kept optional for old call sites
  productNameEn?: string;
  productImage?: string;
  price?: number;         // ignored by server — real price is always looked up server-side
  size: string;
  color: string;
  quantity?: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  isLoading: boolean;
  fetchCart: () => Promise<void>;
  addItem: (item: AddCartItemInput) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  openCart: () => void;
  closeCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCartStore = create<CartState>()((set, get) => ({
  items: [],
  isOpen: false,
  isLoading: false,
  fetchCart: async () => {
    try {
      const res = await cartApi.get();
      set({ items: res.data.items || [] });
    } catch {}
  },
  addItem: async (item) => {
    set({ isLoading: true });
    try {
      const res = await cartApi.addItem(item);
      set({ items: res.data.items || [], isLoading: false, isOpen: true });
    } catch { set({ isLoading: false }); }
  },
  updateQuantity: async (itemId, quantity) => {
    const res = await cartApi.updateQuantity(itemId, quantity);
    set({ items: res.data.items || [] });
  },
  removeItem: async (itemId) => {
    const res = await cartApi.removeItem(itemId);
    set({ items: res.data.items || [] });
  },
  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
  totalPrice: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
}));

// ─── Wishlist Store ───────────────────────────────────────────────────────────
interface WishlistState {
  productIds: Set<string>;
  count: number;
  isLoading: boolean;
  fetch:  () => Promise<void>;
  toggle: (productId: string) => Promise<boolean>; // returns true if added
  has:    (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()((set, get) => ({
  productIds: new Set(),
  count: 0,
  isLoading: false,

  fetch: async () => {
    try {
      const { wishlistApi } = await import('../assest/api');
      const res = await wishlistApi.get();
      const ids = new Set<string>((res.data.items || []).map((i: any) => i.product_id as string));
      set({ productIds: ids, count: ids.size });
    } catch {}
  },

  toggle: async (productId: string) => {
    set({ isLoading: true });
    try {
      const { wishlistApi } = await import('../assest/api');
      const res = await wishlistApi.toggle(productId);
      const ids = new Set<string>(
        (res.data.wishlist?.items || []).map((i: any) => i.product_id as string)
      );
      set({ productIds: ids, count: ids.size, isLoading: false });
      return res.data.added as boolean;
    } catch {
      set({ isLoading: false });
      return false;
    }
  },

  has: (productId: string) => get().productIds.has(productId),
}));
