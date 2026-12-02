import { awaitable, parse } from "./client";
import type { GraphEntityPage, GraphNeighborPage, GraphType } from "./types";

export function listGraphTypes(spaceId: string) {
  return parse<GraphType[]>(awaitable(`/api/spaces/${spaceId}/graph/types`));
}

export function listGraphEntities(
  spaceId: string,
  params: { type?: string | null; q?: string; limit?: number; offset?: number },
) {
  const query = new URLSearchParams();
  if (params.type !== undefined && params.type !== null) query.set("type", params.type);
  if (params.q) query.set("q", params.q);
  query.set("limit", String(params.limit ?? 50));
  query.set("offset", String(params.offset ?? 0));
  return parse<GraphEntityPage>(
    awaitable(`/api/spaces/${spaceId}/graph/entities?${query.toString()}`),
  );
}

export function listGraphNeighbors(
  spaceId: string,
  entityId: string,
  params: { type?: string | null; limit?: number; offset?: number },
) {
  const query = new URLSearchParams();
  if (params.type !== undefined && params.type !== null) query.set("type", params.type);
  query.set("limit", String(params.limit ?? 50));
  query.set("offset", String(params.offset ?? 0));
  return parse<GraphNeighborPage>(
    awaitable(
      `/api/spaces/${spaceId}/graph/entities/${encodeURIComponent(entityId)}/neighbors?${query.toString()}`,
    ),
  );
}
