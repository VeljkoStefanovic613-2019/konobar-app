import React, { useState } from 'react';
import { Menu } from './Menu';

export function TableView({ 
  sto, 
  racuni, 
  setRacuni, 
  onPay, 
  onDeleteTable, 
  onAddItem, 
  onAddItemFromMenu,
  meni,
  compact = false,
  onOpenTable,
  onBack 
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

  if (!sto) {
    return (
      <div className="bg-white rounded-xl shadow p-4 h-full flex items-center justify-center">
        <p className="text-gray-500 text-center text-sm sm:text-base">Izaberi sto da vidiš račun.</p>
      </div>
    );
  }

  if (!compact) {
    // Full table view
    return (
      <div className="min-h-screen bg-gray-100 p-2 sm:p-4 font-sans">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-2">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-600">
              🍽️ {sto}
            </h1>
            <button
              onClick={onBack}
              className="bg-gray-600 text-white px-3 sm:px-4 py-2 rounded hover:bg-gray-700 text-sm sm:text-base w-full sm:w-auto"
            >
              ← Nazad na pregled
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Menu */}
            <div className="lg:col-span-1 bg-white rounded-xl shadow p-3 sm:p-4">
              <Menu 
                onAddItem={onAddItemFromMenu}
                meni={meni}
                showSearch={true}
                searchValue={pretraga}
                onSearchChange={setPretraga}
              />
            </div>

            {/* Bill */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow p-3 sm:p-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-blue-700">Račun - {sto}</h2>
                <div className="text-base sm:text-lg font-semibold">
                  Ukupno: {izracunajTotal()} RSD
                </div>
              </div>

              {/* Manual item addition */}
              <div className="flex flex-col sm:flex-row gap-2 mb-4">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Naziv artikla"
                    value={artikl}
                    onChange={(e) => setArtikl(e.target.value)}
                    className="border p-2 rounded text-sm col-span-2 sm:col-span-1"
                  />
                  <input
                    type="number"
                    placeholder="Cena (RSD)"
                    value={cena}
                    onChange={(e) => setCena(e.target.value)}
                    className="border p-2 rounded text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Količina"
                    min="1"
                    value={kolicina}
                    onChange={(e) => setKolicina(e.target.value)}
                    className="border p-2 rounded text-sm"
                  />
                </div>
                <button
                  onClick={handleDodajArtikl}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm w-full sm:w-auto"
                >
                  Dodaj
                </button>
              </div>

              {/* Items list */}
              <ul className="divide-y divide-gray-200 max-h-64 sm:max-h-96 overflow-y-auto">
                {(racuni[sto]?.artikli || []).map((a, i) => (
                  <li
                    key={i}
                    className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-2 gap-2 sm:gap-0"
                  >
                    <span className="flex-1 text-sm sm:text-base">{a.naziv}</span>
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

              {/* Actions */}
              <div className="mt-4 flex flex-col sm:flex-row gap-2">
                <button
                  onClick={() => onPay(sto)}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex-1 text-sm sm:text-base"
                >
                  Naplati sto
                </button>
                <button
                  onClick={() => onDeleteTable(sto)}
                  className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 text-sm sm:text-base"
                >
                  Obriši sto
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Compact view for main page
  return (
    <div className="bg-white rounded-xl shadow p-3 sm:p-4 h-full">
      <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-3 text-blue-700">{sto}</h2>

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            placeholder="Naziv artikla"
            value={artikl}
            onChange={(e) => setArtikl(e.target.value)}
            className="border p-2 rounded text-sm col-span-2 sm:col-span-1"
          />
          <input
            type="number"
            placeholder="Cena (RSD)"
            value={cena}
            onChange={(e) => setCena(e.target.value)}
            className="border p-2 rounded text-sm"
          />
          <input
            type="number"
            placeholder="Količina"
            min="1"
            value={kolicina}
            onChange={(e) => setKolicina(e.target.value)}
            className="border p-2 rounded text-sm"
          />
        </div>
        <button
          onClick={handleDodajArtikl}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm w-full sm:w-auto"
        >
          Dodaj
        </button>
      </div>

      <ul className="divide-y divide-gray-200 max-h-48 sm:max-h-96 overflow-y-auto">
        {(racuni[sto]?.artikli || []).map((a, i) => (
          <li
            key={i}
            className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-2 gap-2 sm:gap-0"
          >
            <span className="flex-1 text-sm sm:text-base">{a.naziv}</span>
            <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-start">
              <span className="w-16 text-right text-sm sm:text-base">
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

      <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-2">
        <div className="text-base sm:text-lg font-semibold">
          Ukupno: {izracunajTotal()} RSD
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => onOpenTable(sto)}
            className="bg-purple-600 text-white px-3 sm:px-4 py-2 rounded hover:bg-purple-700 text-sm flex-1 sm:flex-none"
          >
            Pregled stola
          </button>
          <button
            onClick={() => onPay(sto)}
            className="bg-green-600 text-white px-3 sm:px-4 py-2 rounded hover:bg-green-700 text-sm flex-1 sm:flex-none"
          >
            Naplati sto
          </button>
        </div>
      </div>
    </div>
  );
}