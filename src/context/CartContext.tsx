import { createContext, useContext, useEffect, useMemo, useReducer, ReactNode } from "react";

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  color: string;
  image_url: string | null;
  quantity: number;
};

type State = { items: CartItem[] };
type Action =
  | { type: "ADD"; item: CartItem }
  | { type: "REMOVE"; productId: string; color: string }
  | { type: "QTY"; productId: string; color: string; quantity: number }
  | { type: "CLEAR" }
  | { type: "HYDRATE"; state: State };

const STORAGE_KEY = "cart-v1";

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "HYDRATE":
      return action.state;
    case "ADD": {
      const existing = state.items.find(
        (i) => i.productId === action.item.productId && i.color === action.item.color
      );
      if (existing) {
        return {
          items: state.items.map((i) =>
            i === existing ? { ...i, quantity: i.quantity + action.item.quantity } : i
          ),
        };
      }
      return { items: [...state.items, action.item] };
    }
    case "REMOVE":
      return {
        items: state.items.filter(
          (i) => !(i.productId === action.productId && i.color === action.color)
        ),
      };
    case "QTY":
      return {
        items: state.items.map((i) =>
          i.productId === action.productId && i.color === action.color
            ? { ...i, quantity: Math.max(1, action.quantity) }
            : i
        ),
      };
    case "CLEAR":
      return { items: [] };
  }
}

type Ctx = {
  items: CartItem[];
  count: number;
  total: number;
  add: (item: CartItem) => void;
  remove: (productId: string, color: string) => void;
  setQty: (productId: string, color: string, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<Ctx | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { items: [] });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "HYDRATE", state: JSON.parse(raw) });
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo<Ctx>(() => {
    const count = state.items.reduce((s, i) => s + i.quantity, 0);
    const total = state.items.reduce((s, i) => s + i.quantity * i.price, 0);
    return {
      items: state.items,
      count,
      total,
      add: (item) => dispatch({ type: "ADD", item }),
      remove: (productId, color) => dispatch({ type: "REMOVE", productId, color }),
      setQty: (productId, color, quantity) => dispatch({ type: "QTY", productId, color, quantity }),
      clear: () => dispatch({ type: "CLEAR" }),
    };
  }, [state]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
