import { queryClient } from "@/app/query-client";

type ListCachePayload<T> = {
  items: T[];
};

/** Reutiliza item já carregado em listagens para evitar flash ao abrir edição/detalhe */
export function findEntityInListCaches<T extends { id: string }>(
  listsQueryKey: readonly unknown[],
  id: string,
): T | undefined {
  if (!id) {
    return undefined;
  }

  const entries = queryClient.getQueriesData<ListCachePayload<T>>({
    queryKey: listsQueryKey,
  });

  for (const [, data] of entries) {
    const found = data?.items.find((item) => item.id === id);
    if (found) {
      return found;
    }
  }

  return undefined;
}

/** placeholderData: cache da própria query, listagem ou undefined */
export function entityDetailPlaceholderData<T extends { id: string }>(
  listsQueryKey: readonly unknown[],
  detailQueryKey: readonly unknown[],
  id: string,
  previousData: T | undefined,
): T | undefined {
  if (previousData) {
    return previousData;
  }

  const fromDetail = queryClient.getQueryData<T>(detailQueryKey);
  if (fromDetail) {
    return fromDetail;
  }

  return findEntityInListCaches<T>(listsQueryKey, id);
}
