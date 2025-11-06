// Revenue.jsx - Updated
import React from 'react';

export function Revenue({ dnevnaZarada, onClearAll }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center space-x-3 mb-4">
        <div className="bg-green-100 p-2 rounded-xl">
          <span className="text-green-600 text-lg">💰</span>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Dnevna zarada</h2>
          <p className="text-slate-500 text-sm">Ukupno prihoda za danas</p>
        </div>
      </div>
      
      <div className="mb-6">
        <p className="text-3xl font-bold text-green-600 mb-2">{dnevnaZarada} RSD</p>
        <div className="w-full bg-slate-100 rounded-full h-2">
          <div 
            className="bg-green-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${Math.min((dnevnaZarada / 50000) * 100, 100)}%` }}
          ></div>
        </div>
      </div>
      
      <button
        onClick={onClearAll}
        className="w-full bg-red-500 text-white py-3 rounded-lg hover:bg-red-600 transition-colors font-medium text-sm flex items-center justify-center space-x-2 px-4"
      >
        <span>🗑️</span>
        <span className="whitespace-nowrap">Obriši sve račune</span>
      </button>
    </div>
  );
}