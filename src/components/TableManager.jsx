import React, { useState } from 'react';

export function TableManager({ 
  stolovi, 
  setStolovi, 
  racuni, 
  selektovanSto, 
  setSelektovanSto, 
  onOpenTable, 
  onDeleteTable,
  showMenu, 
  onToggleMenu,
  onOpenMenuManager
}) {
  const [noviSto, setNoviSto] = useState("");

  const dodajSto = () => {
    if (!noviSto.trim()) return;
    if (stolovi.includes(noviSto)) {
      alert("Sto već postoji!");
      return;
    }
    setStolovi([...stolovi, noviSto]);
    setNoviSto("");
  };

  const izracunajTotal = (sto) => 
    (racuni[sto]?.artikli || []).reduce((s, a) => s + (a.ukupno || a.cena), 0);

  const handleTableClick = (sto) => {
    setSelektovanSto(sto);
    onOpenTable(sto); // This will open the modal
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 gap-2">
        <h2 className="text-lg md:text-xl font-semibold">Stolovi</h2>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={onToggleMenu}
            className="bg-purple-600 text-white px-3 py-2 rounded text-sm hover:bg-purple-700 flex-1 sm:flex-none"
          >
            {showMenu ? "📋 Sakrij Meni" : "📋 Prikaži Meni"}
          </button>
          <button
            onClick={onOpenMenuManager}
            className="bg-orange-600 text-white px-3 py-2 rounded text-sm hover:bg-orange-700 flex-1 sm:flex-none"
          >
            🛠️ Meni
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
        {stolovi.map((sto) => (
          <div
            key={sto}
            className={`p-3 rounded-xl shadow flex flex-col justify-between cursor-pointer ${
              selektovanSto === sto
                ? "bg-blue-500 text-white"
                : "bg-white hover:bg-blue-100"
            }`}
            onClick={() => handleTableClick(sto)}
          >
            <div className="flex-1">
              <div className="font-semibold text-sm md:text-base">{sto}</div>
              <div className="text-xs md:text-sm">
                {izracunajTotal(sto)} RSD
              </div>
            </div>
            <div className="flex justify-end items-center mt-2">
              <button
                onClick={(e) => {
                  e.stopPropagation(); // Prevent triggering the table click
                  onDeleteTable(sto);
                }}
                className="text-xs text-red-600 hover:text-red-800"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Novi sto (npr. Bašta 1)"
          value={noviSto}
          onChange={(e) => setNoviSto(e.target.value)}
          className="border p-2 rounded flex-1 text-sm"
        />
        <button
          onClick={dodajSto}
          className="bg-green-600 text-white px-4 rounded hover:bg-green-700"
        >
          ➕
        </button>
      </div>
    </>
  );
}