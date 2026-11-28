import { useShallow } from "zustand/react/shallow";

import { useDemoStore, type DemoStoreState } from "@/services/adapters/demo/demo-store";

/**
 * Zustand com shallow no resultado do selector.
 * Não use `.map` que cria objetos novos aqui — shallow compara referências dos itens;
 * enriqueça com `useMemo` no componente (ver `ideaService.useList`).
 */
export function useDemoCatalog<T>(selector: (state: DemoStoreState) => T): T {
  return useDemoStore(useShallow(selector));
}