import { create } from 'zustand';
import { Save, load, persist, wipe } from './state';
import { setLang } from '../i18n';

export type Screen = string;
interface Store {
  save: Save | null; screen: Screen; stack: Screen[]; params: any; toast: string | null;
  setSave: (s: Save | null) => void;
  mutate: (f: (s: Save) => any) => any;
  go: (s: Screen, params?: any) => void; back: () => void; root: (s: Screen) => void; notify: (m: string) => void; reset: () => void;
}
export const useStore = create<Store>((set, get) => ({
  save: load(), screen: 'splash', stack: [], params: null, toast: null,
  setSave: (s) => { if (s) { persist(s); setLang(s.lang); } set({ save: s }); },
  mutate: (f) => {
    const cur = get().save; if (!cur) return;
    const s = structuredClone(cur); const r = f(s); persist(s); set({ save: s }); return r;
  },
  go: (screen, params) => set((st) => ({ stack: [...st.stack, st.screen], screen, params })),
  back: () => set((st) => { const p = st.stack[st.stack.length - 1]; return p ? { screen: p, stack: st.stack.slice(0, -1), params: null } : st; }),
  root: (screen) => set({ screen, stack: [], params: null }),
  notify: (m) => { set({ toast: m }); setTimeout(() => { if (get().toast === m) set({ toast: null }); }, 2600); },
  reset: () => { wipe(); set({ save: null, screen: 'lang', stack: [] }); },
}));
