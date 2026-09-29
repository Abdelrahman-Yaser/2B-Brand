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
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
}

// استخراج الـ role من الـ JWT
const getRoleFromToken = (token: string): string | null => {
  try {
    const decoded = jwtDecode<JwtPayload>(token);

    // التأكد أن التوكن لم ينتهِ
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      return null;
    }

    return decoded.role ?? null;
  } catch {
    return null;
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,

      // ─────────────────────────────────────────────────────────
      // Login
      // ─────────────────────────────────────────────────────────

      login: async (email, password) => {
        set({ isLoading: true });

        try {
          const res = await authApi.login({ email, password });

          const { user, token } = res.data;

          // لا نعتمد على role القادم من الـ API
          // role مصدره الـ JWT
          const role = getRoleFromToken(token);

          // تخزين الـ JWT لاستخدامه مع Axios
          localStorage.setItem('2B_token', token);

          set({
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
              role: role ?? 'user',
            },
            token,
            isLoading: false,
          });
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      // ─────────────────────────────────────────────────────────
      // Register
      // ─────────────────────────────────────────────────────────

      register: async (data) => {
        set({ isLoading: true });

        try {
          const res = await authApi.register(data);

          const { user, token } = res.data;

          // role من الـ JWT
          const role = getRoleFromToken(token);

          // تخزين الـ JWT
          localStorage.setItem('2B_token', token);

          set({
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
              role: role ?? 'user',
            },
            token,
            isLoading: false,
          });
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      // ─────────────────────────────────────────────────────────
      // Logout
      // ─────────────────────────────────────────────────────────

      logout: () => {
        localStorage.removeItem('2B_token');

        set({
          user: null,
          token: null,
          isLoading: false,
        });
      },
    }),

    {
      name: '2B_auth',

      // فقط البيانات المهمة للمستخدم يتم حفظها
      // role و token لا يتم حفظهم هنا
      partialize: (state) => ({
        user: state.user
          ? {
              id: state.user.id,
              name: state.user.name,
              email: state.user.email,
            }
          : null,
      }),

      // بعد Refresh:
      // 1. نقرأ الـ token من localStorage
      // 2. نفك الـ JWT
      // 3. نستخرج الـ role
      onRehydrateStorage: () => {
        return (state) => {
          if (!state?.user) {
            return;
          }

          const token = localStorage.getItem('2B_token');

          // مفيش token
          if (!token) {
            useAuthStore.setState({
              user: null,
              token: null,
            });

            return;
          }

          // استخراج role من JWT
          const role = getRoleFromToken(token);

          // Token غير صالح أو منتهي
          if (!role) {
            localStorage.removeItem('2B_token');

            useAuthStore.setState({
              user: null,
              token: null,
            });

            return;
          }

          // إعادة بناء user
          useAuthStore.setState({
            token,
            user: {
              ...state.user,
              role,
            },
          });
        };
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