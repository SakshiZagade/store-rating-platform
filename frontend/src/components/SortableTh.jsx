export default function SortableTh({ label, field, sort, onSort }) {
  const active = sort.by === field;
  const arrow = active ? (sort.order === 'asc' ? '▲' : '▼') : '↕';

  return (
    <th className="sortable" onClick={() => onSort(field)} aria-sort={active ? (sort.order === 'asc' ? 'ascending' : 'descending') : 'none'}>
      {label} <span className={active ? 'arrow active' : 'arrow'}>{arrow}</span>
    </th>
  );
}
