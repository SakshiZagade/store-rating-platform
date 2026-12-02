import { useState } from 'react';

export default function useSort(initial) {
  const [sort, setSort] = useState(initial);

  const toggleSort = (field) =>
    setSort((prev) =>
      prev.by === field
        ? { by: field, order: prev.order === 'asc' ? 'desc' : 'asc' }
        : { by: field, order: 'asc' }
    );

  return [sort, toggleSort];
}
