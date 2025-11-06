import React, { useState } from 'react';

export function Menu({ onAddItem, meni, showSearch = true, searchValue = "", onSearchChange }) {
  const [localPretraga, setLocalPretraga] = useState("");
  const [activeCategory, setActiveCategory] = useState(Object.keys(meni)[0] || "");
  const [kolicina, setKolicina] = useState("1");

  const pretraga = searchValue !== undefined ? searchValue : localPretraga;
  const setPretraga = onSearchChange || setLocalPretraga;

  const handleAddItemWithQuantity = (artikal) => {
    onAddItem(artikal, parseInt(kolicina) || 1);
    setKolicina("1");
  };

  const filtriraniArtikli = () => {
    if (!pretraga) return meni;
    
    const filtrirani = {};
    Object.entries(meni).forEach(([kategorija, artikli]) => {
      const filtriraniUKategoriji = artikli.filter(artikal =>
        artikal.naziv.toLowerCase().includes(pretraga.toLowerCase())
      );
      if (filtriraniUKategoriji.length > 0) {
        filtrirani[kategorija] = filtriraniUKategoriji;
      }
    });
    return filtrirani;
  };

  const meniZaPrikaz = filtriraniArtikli();

  // Get category icon
  const getCategoryIcon = (category) => {
    const icons = {
      "VODA": "💧",
      "ENERGETSKI NAPICI": "⚡",
      "VINO": "🍷",
      "PIVO": "🍺",
      "ALKOHOLNI NAPICI": "🥃",
      "KAFE I TOPLI NAPICI": "☕",
      "SOKOVI": "🧃"
    };
    return icons[category] || "📋";
  };

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-bold text-purple-600">📋 Meni</h3>
        {showSearch && (
          <div className="flex gap-2">
            <div className="flex items-center gap-1">
             
            </div>
            <div className="relative w-48">
              <input
                type="text"
                placeholder="🔍 Pretraži artikle..."
                value={pretraga}
                onChange={(e) => setPretraga(e.target.value)}
                className="border p-2 rounded w-full text-sm"
              />
              {pretraga && (
                <button
                  onClick={() => setPretraga("")}
                  className="absolute right-2 top-2 text-gray-500"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Category Tabs */}
      {!pretraga && (
        <div className="flex overflow-x-auto gap-1 mb-4 pb-2">
          {Object.keys(meni).map((kategorija) => (
            <button
              key={kategorija}
              onClick={() => setActiveCategory(kategorija)}
              className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm whitespace-nowrap ${
                activeCategory === kategorija
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>{getCategoryIcon(kategorija)}</span>
              <span>{kategorija.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      )}

      {/* Menu Items */}
      <div className="max-h-96 overflow-y-auto">
        {pretraga ? (
          // Search results
          Object.entries(meniZaPrikaz).map(([kategorija, artikli]) => (
            <div key={kategorija} className="mb-4">
              <h4 className="font-semibold text-gray-700 mb-2 border-b pb-1 text-sm flex items-center gap-2">
                <span>{getCategoryIcon(kategorija)}</span>
                {kategorija}
              </h4>
              <div className="grid grid-cols-1 gap-1">
                {artikli.map((artikal, index) => (
                  <button
                    key={index}
                    onClick={() => handleAddItemWithQuantity(artikal)}
                    className="text-left p-2 hover:bg-gray-100 rounded text-sm flex justify-between items-center"
                  >
                    <span className="flex-1">{artikal.naziv}</span>
                    <span className="text-green-600 font-semibold ml-2">
                      {artikal.cena} RSD
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))
        ) : (
          // Category view
          <div>
            <h4 className="font-semibold text-gray-700 mb-2 border-b pb-1 text-sm flex items-center gap-2">
              <span>{getCategoryIcon(activeCategory)}</span>
              {activeCategory}
            </h4>
            <div className="grid grid-cols-1 gap-1">
              {meni[activeCategory]?.map((artikal, index) => (
                <button
                  key={index}
                  onClick={() => handleAddItemWithQuantity(artikal)}
                  className="text-left p-2 hover:bg-gray-100 rounded text-sm flex justify-between items-center"
                >
                  <span className="flex-1 text-left">{artikal.naziv}</span>
                  <span className="text-green-600 font-semibold ml-2 whitespace-nowrap">
                    {artikal.cena} RSD
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
        
        {Object.keys(meniZaPrikaz).length === 0 && (
          <p className="text-gray-500 text-center py-4">
            Nema rezultata za pretragu: "{pretraga}"
          </p>
        )}
      </div>
    </div>
  );
}