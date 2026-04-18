'use client';

import { ReactNode } from 'react';

type Column<T> = {
  key: string;
  header: string;
  render: (item: T) => ReactNode;
};

type ResourceTableProps<T> = {
  items: T[];
  columns: Column<T>[];
  emptyMessage: string;
};

export function ResourceTable<T>({
  items,
  columns,
  emptyMessage,
}: ResourceTableProps<T>) {
  if (!items.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[#d9cbb6] bg-[#faf6f0] px-5 py-10 text-center text-sm text-slate-600">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e7dccd]">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#e7dccd]">
          <thead className="bg-[#faf6f0]">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0e7db] bg-white">
            {items.map((item, index) => (
              <tr key={index} className="align-top">
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-4 text-sm text-slate-700">
                    {column.render(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
