import { useState } from 'react';

/**
 * limit/offset pagination state. Backend list endpoints return no totals,
 * so "has more" is inferred from the row count.
 */
export function usePage(defaultLimit = 10) {
  const [limit, setLimit] = useState(defaultLimit);
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  function reset() {
    setOffset(0);
    setPage(1);
  }

  function next(rowsLength) {
    if (rowsLength === limit) {
      setOffset((o) => o + limit);
      setPage((p) => p + 1);
      return true;
    }
    return false;
  }

  function prev() {
    if (page <= 1) return;
    setOffset((o) => Math.max(0, o - limit));
    setPage((p) => p - 1);
  }

  function changeLimit(newLimit) {
    setLimit(newLimit);
    reset();
  }

  return {
    limit,
    offset,
    page,
    hasMore,
    setHasMore,
    reset,
    next,
    prev,
    changeLimit,
  };
}
