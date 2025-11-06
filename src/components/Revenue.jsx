import React from 'react';

export function Revenue({ dnevnaZarada, onClearAll }) {
  return (
    <div className="flex-1 bg-white rounded-xl shadow p-4 h-fit">
      <h2 className="text-xl font-bold mb-3 text-green-600">💰 Dnevna zarada</h2>
      <p className="text-2xl font-semibold mb-4">{dnevnaZarada} RSD</p>
      <button
        onClick={onClearAll}
        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 w-full"
      >
        Obriši sve račune
      </button>
    </div>
  );
}