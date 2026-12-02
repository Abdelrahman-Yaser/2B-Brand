import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { jwtDecode } from 'jwt-decode';
import { cartApi, authApi } from '../axios/api';

// ─────────────────────────────────────────────────────────────
// Auth Store
// ─────────────────────────────────────────────────────────────
interface JwtPayload {
  sub: string;
  role: string;
  iat?: number;
  exp?: number;
}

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
  hasHydrated: boolean;

  restoreSession: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
}

// Extract role from JWT
const getRoleFromToken = (token: string): string | null => {
  try {
    const decoded = jwtDecode<JwtPayload>(token);

    // Reject expired or missing-expiration tokens
    if (!decoded.exp || decoded.exp * 1000 <= Date.now()) {
      return null;
    }

    return decoded.role || null;
  } catch {
    return null;
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial State
      user: null,
      token: null,
      isLoading: false,
      hasHydrated: false,

      // ==========================================
      // Restore Session
      // ==========================================

      restoreSession: () => {
        try {
          const persistedUser = get().user;

          const token =
            typeof window !== 'undefined'
              ? localStorage.getItem('2B_token')
              : null;

          const role = token
            ? getRoleFromToken(token)
            : null;

          if (!persistedUser || !token || !role) {
            if (typeof window !== 'undefined') {
              localStorage.removeItem('2B_token');
            }

            set({
              user: null,
              token: null,
            });

            return;
          }

          set({
            token,
            user: {
              ...persistedUser,
              role,
            },
          });
        } catch (error) {

          set({
            user: null,
            token: null,
          });
        } finally {
          set({
            hasHydrated: true,
          });
        }
      },


login: async (email, password) => {
  set({ isLoading: true });

  try {
    const res = await authApi.login({ email, password });

    const { user, token } = res.data || {};

    const role = token ? getRoleFromToken(token) : null;

    if (!user || !token || !role) {
      throw new Error('User, token, or role is missing');
    }

    localStorage.setItem('2B_token', token);

    set({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
      },
      token,
      isLoading: false,
      hasHydrated: true,
    });
  } catch (error) {
    set({ isLoading: false });
    throw error;
  }
},


      // ==========================================
      // Register
      // ==========================================

      register: async (data) => {
        set({ isLoading: true });

        try {
          const res = await authApi.register(data);

          const { user, token } = res.data;

          const role = getRoleFromToken(token);

          if (!role) {
            throw new Error('Invalid or expired authentication token');
          }

          localStorage.setItem('2B_token', token);

          set({
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
              role,
            },
            token,
            isLoading: false,
            hasHydrated: true,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      // ==========================================
      // Logout
      // ==========================================

      logout: () => {
        localStorage.removeItem('2B_token');

        set({
          user: null,
          token: null,
          isLoading: false,
          hasHydrated: true,
        });
      },
    }),

    {
      name: '2B_auth',

      // Persist only basic user information
      partialize: (state) => ({
        user: state.user
          ? {
              id: state.user.id,
              name: state.user.name,
              email: state.user.email,
            }
          : null,
      }),

      // Called after Zustand restores persisted state
      onRehydrateStorage: () => (state) => {
        state?.restoreSession();
      },
    }
  )
);


// ─────────────────────────────────────────────────────────────
// Cart Store
// ─────────────────────────────────────────────────────────────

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
  price?: number; // ignored by server — real price is always looked up server-side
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

  // ─────────────────────────────────────────────────────────
  // Fetch Cart
  // ─────────────────────────────────────────────────────────

  fetchCart: async () => {
    try {
      const res = await cartApi.get();

      set({
        items: mergeDuplicateItems(res.data.items || []),
      });
    } catch {}
  },

  // ─────────────────────────────────────────────────────────
  // Add Item
  // ─────────────────────────────────────────────────────────

  addItem: async (newItem) => {
    set({ isLoading: true });

    try {
      const currentItems = get().items;

      // ندور هل المنتج بنفس المقاس واللون موجود في السلة
      const existingItem = currentItems.find(
        (i) =>
          i.productId === newItem.productId &&
          i.size === newItem.size &&
          i.color === newItem.color
      );

      if (existingItem) {
        // لو موجود، نزود الكمية
        const newQty =
          existingItem.quantity + (newItem.quantity || 1);

        const res = await cartApi.updateQuantity(
          existingItem.id,
          newQty
        );

        set({
          items: mergeDuplicateItems(res.data.items || []),
          isLoading: false,
          isOpen: true,
        });
      } else {
        // لو مش موجود، نضيفه
        const res = await cartApi.addItem(newItem);

        set({
          items: mergeDuplicateItems(res.data.items || []),
          isLoading: false,
          isOpen: true,
        });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  // ─────────────────────────────────────────────────────────
  // Update Quantity
  // ─────────────────────────────────────────────────────────

  updateQuantity: async (itemId, quantity) => {
    const res = await cartApi.updateQuantity(itemId, quantity);

    set({
      items: mergeDuplicateItems(res.data.items || []),
    });
  },

  // ─────────────────────────────────────────────────────────
  // Remove Item
  // ─────────────────────────────────────────────────────────

  removeItem: async (itemId) => {
    const res = await cartApi.removeItem(itemId);

    set({
      items: mergeDuplicateItems(res.data.items || []),
    });
  },

  // ─────────────────────────────────────────────────────────
  // Cart UI
  // ─────────────────────────────────────────────────────────

  openCart: () => set({ isOpen: true }),

  closeCart: () => set({ isOpen: false }),

  totalItems: () =>
    get().items.reduce(
      (sum, i) => sum + i.quantity,
      0
    ),

  totalPrice: () =>
    get().items.reduce(
      (sum, i) => sum + i.price * i.quantity,
      0
    ),
}));

// ─────────────────────────────────────────────────────────────
// Merge Duplicate Cart Items
// ─────────────────────────────────────────────────────────────

function mergeDuplicateItems(items: CartItem[]): CartItem[] {
  const map = new Map<string, CartItem>();

  for (const item of items) {
    // مفتاح فريد يعتمد على:
    // product + size + color
    const key = `${item.productId}-${item.size}-${item.color}`;

    if (map.has(key)) {
      const existing = map.get(key)!;

      existing.quantity += item.quantity;
    } else {
      map.set(key, {
        ...item,
      });
    }
  }

  return Array.from(map.values());
}

// ─────────────────────────────────────────────────────────────
// Wishlist Store
// ─────────────────────────────────────────────────────────────

interface WishlistState {
  productIds: Set<string>;
  count: number;
  isLoading: boolean;
  fetch: () => Promise<void>;
  toggle: (productId: string) => Promise<boolean>;
  has: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  (set, get) => ({
    productIds: new Set(),
    count: 0,
    isLoading: false,

    // ───────────────────────────────────────────────────────
    // Fetch Wishlist
    // ───────────────────────────────────────────────────────

    fetch: async () => {
      try {
        const { wishlistApi } = await import('../axios/api');

        const res = await wishlistApi.get();

        const ids = new Set<string>(
          (res.data.items || []).map(
            (i: any) => i.product_id as string
          )
        );

        set({
          productIds: ids,
          count: ids.size,
        });
      } catch {}
    },

    // ───────────────────────────────────────────────────────
    // Toggle Wishlist
    // ───────────────────────────────────────────────────────

    toggle: async (productId: string) => {
      set({ isLoading: true });

      try {
        const { wishlistApi } = await import('../axios/api');

        const res = await wishlistApi.toggle(productId);

        const ids = new Set<string>(
          (res.data.wishlist?.items || []).map(
            (i: any) => i.product_id as string
          )
        );

        set({
          productIds: ids,
          count: ids.size,
          isLoading: false,
        });

        return res.data.added as boolean;
      } catch {
        set({ isLoading: false });

        return false;
      }
    },

    // ───────────────────────────────────────────────────────
    // Check Wishlist
    // ───────────────────────────────────────────────────────

    has: (productId: string) =>
      get().productIds.has(productId),
  })
);