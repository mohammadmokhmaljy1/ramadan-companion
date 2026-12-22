interface SortableHeaderProps {
  label: string;
  column: {
    getToggleSortingHandler: () => ((event: unknown) => void) | undefined;
    getIsSorted: () => false | 'asc' | 'desc';
  };
}

export function SortableHeader({ label, column }: SortableHeaderProps) {
  const sorted = column.getIsSorted();

  return (
    <button
      type="button"
      onClick={column.getToggleSortingHandler()}
      className="inline-flex items-center gap-1.5 font-semibold text-[#8faea3] transition-colors hover:text-[#e5be67]"
    >
      {label}
      <span
        className={`text-xs ${sorted ? 'text-[#e5be67]' : 'text-[#5e7d72]'}`}
        aria-hidden="true"
      >
        {sorted === 'asc' ? '↑' : sorted === 'desc' ? '↓' : '↕'}
      </span>
    </button>
  );
}
