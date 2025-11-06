import React, { useState } from 'react';
import { Menu } from './Menu';

export function TableModal({ 
  sto, 
  racuni, 
  setRacuni, 
  onPay, 
  onDeleteTable, 
  onAddItem, 
  onAddItemFromMenu,
  meni,
  onClose 
}) {
  const [artikl, setArtikl] = useState("");
  const [cena, setCena] = useState("");
  const [kolicina, setKolicina] = useState("1");
  const [pretraga, setPretraga] = useState("");

  const obrisiArtikl = (index) => {
    const noviArtikli = racuni[sto].artikli.filter((_, i) => i !== index);
    setRacuni({
      ...racuni,
      [sto]: { artikli: noviArtikli },
    });
  };

  const izracunajTotal = () => 
    (racuni[sto]?.artikli || []).reduce((s, a) => s + (a.ukupno || a.cena), 0);

  const handleDodajArtikl = () => {
    if (artikl) {
      onAddItem(artikl, cena, kolicina);
      setArtikl("");
      setCena("");
      setKolicina("1");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-full mx-2 sm:max-w-6xl max-h-[95vh] sm:max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 sm:p-6 border-b">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-600">
            🍽️ {sto}
          </h1>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl sm:text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 p-4 sm:p-6">
            {/* Menu Section */}
            <div className="lg:col-span-1">
              <div className="bg-gray-50 rounded-xl p-3 sm:p-4 h-full">
                <Menu 
                  onAddItem={onAddItemFromMenu}
                  meni={meni}
                  showSearch={true}
                  searchValue={pretraga}
                  onSearchChange={setPretraga}
                />
              </div>
            </div>

            {/* Bill Section */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl border p-3 sm:p-4 h-full">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-blue-700">Račun - {sto}</h2>
                  <div className="text-base sm:text-lg font-semibold">
                    Ukupno: {izracunajTotal()} RSD
                  </div>
                </div>

                {/* Manual Item Addition */}
                <div className="flex flex-col sm:flex-row gap-2 mb-4">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Naziv artikla"
                      value={artikl}
                      onChange={(e) => setArtikl(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleDodajArtikl()}
                      className="border p-2 rounded text-sm col-span-2 sm:col-span-1"
                    />
                    <input
                      type="number"
                      placeholder="Cena (RSD)"
                      value={cena}
                      onChange={(e) => setCena(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleDodajArtikl()}
                      className="border p-2 rounded text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Količina"
                      min="1"
                      value={kolicina}
                      onChange={(e) => setKolicina(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleDodajArtikl()}
                      className="border p-2 rounded text-sm"
                    />
                  </div>
                  <button
                    onClick={handleDodajArtikl}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm sm:w-auto w-full"
                  >
                    Dodaj
                  </button>
                </div>

                {/* Items List */}
                <div className="max-h-64 sm:max-h-96 overflow-y-auto">
                  <ul className="divide-y divide-gray-200">
                    {(racuni[sto]?.artikli || []).map((a, i) => (
                      <li
                        key={i}
                        className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-2 sm:py-3 px-2 hover:bg-gray-50 rounded gap-2 sm:gap-3"
                      >
                        <span className="flex-1 text-sm sm:text-base font-medium">{a.naziv}</span>
                        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-start">
                          <span className="w-16 text-right font-semibold text-sm sm:text-base">
                            {a.cena} RSD
                          </span>
                          <div className="flex items-center border rounded">
                            <button
                              onClick={() => {
                                const noviArtikli = [...racuni[sto].artikli];
                                if (noviArtikli[i].kolicina > 1) {
                                  noviArtikli[i].kolicina -= 1;
                                  noviArtikli[i].ukupno = noviArtikli[i].kolicina * noviArtikli[i].cena;
                                  setRacuni({
                                    ...racuni,
                                    [sto]: { artikli: noviArtikli },
                                  });
                                }
                              }}
                              className="px-2 py-1 text-gray-600 hover:bg-gray-100 text-sm"
                            >
                              -
                            </button>
                            <span className="px-2 sm:px-3 py-1 min-w-8 text-center text-sm">
                              {a.kolicina || 1}
                            </span>
                            <button
                              onClick={() => {
                                const noviArtikli = [...racuni[sto].artikli];
                                noviArtikli[i].kolicina = (noviArtikli[i].kolicina || 1) + 1;
                                noviArtikli[i].ukupno = noviArtikli[i].kolicina * noviArtikli[i].cena;
                                setRacuni({
                                  ...racuni,
                                  [sto]: { artikli: noviArtikli },
                                });
                              }}
                              className="px-2 py-1 text-gray-600 hover:bg-gray-100 text-sm"
                            >
                              +
                            </button>
                          </div>
                          <span className="w-16 sm:w-20 text-right font-semibold text-sm sm:text-base">
                            {a.ukupno || a.cena} RSD
                          </span>
                          <button
                            onClick={() => obrisiArtikl(i)}
                            className="text-red-500 hover:text-red-700 text-sm ml-2"
                          >
                            Obriši
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  {(racuni[sto]?.artikli || []).length === 0 && (
                    <p className="text-gray-500 text-center py-6 sm:py-8 text-sm sm:text-base">
                      Nema artikala na računu
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row gap-2 sm:gap-3">
                  <button
                    onClick={() => onPay(sto)}
                    className="bg-green-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-green-700 flex-1 font-semibold text-sm sm:text-base"
                  >
                    Naplati sto ({izracunajTotal()} RSD)
                  </button>
                  <button
                    onClick={() => onDeleteTable(sto)}
                    className="bg-red-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-red-700 font-semibold text-sm sm:text-base"
                  >
                    Obriši sto
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}