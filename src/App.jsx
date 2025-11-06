import React, { useState, useEffect } from "react";
import { TableManager } from "./components/TableManager";
import { TableModal } from "./components/TableModal";
import { Menu } from "./components/Menu";
import { Revenue } from "./components/Revenue";
import { MenuManager } from "./components/MenuManager";
import { useLocalStorage } from "./hooks/useLocalStorage";
import menuData from './menu.json';

export default function App() {
  const [stolovi, setStolovi] = useLocalStorage("stolovi", ["Sto 1", "Sto 2", "Sto 3", "Sto 4", "Sto 5"]);
  const [racuni, setRacuni] = useLocalStorage("racuni", {});
  const [dnevnaZarada, setDnevnaZarada] = useLocalStorage("dnevnaZarada", 0);
  const [meni, setMeni] = useLocalStorage("meni", {});
  const [selektovanSto, setSelektovanSto] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [prikaziMeni, setPrikaziMeni] = useState(false);
  const [prikaziMenuManager, setPrikaziMenuManager] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load menu data on component mount
  useEffect(() => {
    console.log("Initial menu data:", menuData);
    console.log("Stored menu in localStorage:", localStorage.getItem("meni"));
    
    const storedMeni = localStorage.getItem("meni");
    
    if (!storedMeni || storedMeni === "{}" || storedMeni === "null") {
      console.log("Loading default menu from menu.json");
      setMeni(menuData);
    } else {
      console.log("Loading menu from localStorage");
      try {
        const parsedMeni = JSON.parse(storedMeni);
        if (Object.keys(parsedMeni).length === 0) {
          setMeni(menuData);
        }
      } catch (error) {
        console.error("Error parsing stored menu:", error);
        setMeni(menuData);
      }
    }
    setIsLoading(false);
  }, []);

  // Debug: log when menu changes
  useEffect(() => {
    console.log("Current menu state:", meni);
    console.log("Menu categories:", Object.keys(meni).length);
  }, [meni]);

  // Handle adding items from menu
  const dodajArtiklIzMenija = (artikalIzMenija, quantity = 1) => {
    const targetSto = selektovanSto;
    if (!targetSto) {
      alert("Prvo izaberite sto!");
      return;
    }
    
    const kolicina = parseInt(quantity) || 1;
    const trenutniArtikli = racuni[targetSto]?.artikli || [];
    const postojecArtikalIndex = trenutniArtikli.findIndex(
      a => a.naziv.toLowerCase() === artikalIzMenija.naziv.toLowerCase()
    );

    if (postojecArtikalIndex !== -1) {
      // Update existing item quantity
      const noviArtikli = [...trenutniArtikli];
      noviArtikli[postojecArtikalIndex].kolicina = 
        (noviArtikli[postojecArtikalIndex].kolicina || 1) + kolicina;
      noviArtikli[postojecArtikalIndex].ukupno = 
        noviArtikli[postojecArtikalIndex].kolicina * noviArtikli[postojecArtikalIndex].cena;
      
      setRacuni({ 
        ...racuni, 
        [targetSto]: { artikli: noviArtikli } 
      });
    } else {
      // Add new item
      const noviArtikal = {
        naziv: artikalIzMenija.naziv,
        cena: artikalIzMenija.cena,
        kolicina: kolicina,
        ukupno: artikalIzMenija.cena * kolicina
      };

      const novi = {
        ...(racuni[targetSto] || {}),
        artikli: [
          ...trenutniArtikli,
          noviArtikal,
        ],
      };
      setRacuni({ ...racuni, [targetSto]: novi });
    }
  };

  // Handle manual item addition with search and quantity
  const dodajArtikl = (artikl, cena, quantity = 1) => {
    const targetSto = selektovanSto;
    if (!targetSto || !artikl) return;
    
    // Search for the item in menu
    let foundItem = null;
    Object.values(meni).forEach(kategorija => {
      kategorija.forEach(item => {
        if (item.naziv.toLowerCase() === artikl.toLowerCase()) {
          foundItem = item;
        }
      });
    });

    const cenaNumber = foundItem ? foundItem.cena : parseFloat(cena) || 0;
    const kolicina = parseInt(quantity) || 1;

    // If item exists in current bill, update quantity
    const trenutniArtikli = racuni[targetSto]?.artikli || [];
    const postojecArtikalIndex = trenutniArtikli.findIndex(
      a => a.naziv.toLowerCase() === artikl.toLowerCase()
    );

    if (postojecArtikalIndex !== -1) {
      // Update existing item quantity
      const noviArtikli = [...trenutniArtikli];
      noviArtikli[postojecArtikalIndex].kolicina = 
        (noviArtikli[postojecArtikalIndex].kolicina || 1) + kolicina;
      noviArtikli[postojecArtikalIndex].ukupno = 
        noviArtikli[postojecArtikalIndex].kolicina * noviArtikli[postojecArtikalIndex].cena;
      
      setRacuni({ 
        ...racuni, 
        [targetSto]: { artikli: noviArtikli } 
      });
    } else {
      // Add new item
      const noviArtikal = {
        naziv: artikl,
        cena: cenaNumber,
        kolicina: kolicina,
        ukupno: cenaNumber * kolicina
      };

      const novi = {
        ...(racuni[targetSto] || {}),
        artikli: [
          ...trenutniArtikli,
          noviArtikal,
        ],
      };
      setRacuni({ ...racuni, [targetSto]: novi });
    }
  };

  // Handle bill payment
  const naplatiSto = (sto) => {
    const iznos = (racuni[sto]?.artikli || []).reduce((s, a) => s + (a.ukupno || a.cena), 0);
    setDnevnaZarada((prev) => prev + iznos);
    const novi = { ...racuni };
    delete novi[sto];
    setRacuni(novi);
    if (selektovanSto === sto) setSelektovanSto(null);
    setModalOpen(false);
  };

  // Handle table deletion
  const obrisiSto = (sto) => {
    if (window.confirm(`Obrisati ${sto}?`)) {
      setStolovi(stolovi.filter(s => s !== sto));
      const noviRacuni = { ...racuni };
      delete noviRacuni[sto];
      setRacuni(noviRacuni);
      if (selektovanSto === sto) setSelektovanSto(null);
      setModalOpen(false);
    }
  };

  // Clear all data
  const obrisiSve = () => {
    if (window.confirm("Da li sigurno želiš da obrišeš sve račune i zaradu?")) {
      setRacuni({});
      setDnevnaZarada(0);
      setSelektovanSto(null);
      setModalOpen(false);
    }
  };

  // Reset menu to default from menu.json
  const resetMenuToDefault = () => {
    if (window.confirm("Vratiti meni na podrazumevane vrednosti iz menu.json?")) {
      setMeni(menuData);
    }
  };

  // Open table modal
  const otvoriModal = (sto) => {
    setSelektovanSto(sto);
    setModalOpen(true);
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Učitavanje menija...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 font-sans">
      <h1 className="text-2xl md:text-3xl font-bold mb-4 text-center text-blue-600">
        💼 Konobarska Aplikacija
      </h1>

      {/* Debug info */}
      <div className="text-center text-sm text-gray-500 mb-2">
        Menu categories: {Object.keys(meni).length}
        {Object.keys(meni).length === 0 && (
          <span className="text-red-500 ml-2">(No menu data loaded!)</span>
        )}
      </div>

      {/* Table Modal */}
      {modalOpen && selektovanSto && (
        <TableModal
          sto={selektovanSto}
          racuni={racuni}
          setRacuni={setRacuni}
          onPay={naplatiSto}
          onDeleteTable={obrisiSto}
          onAddItem={dodajArtikl}
          onAddItemFromMenu={dodajArtiklIzMenija}
          meni={meni}
          onClose={() => setModalOpen(false)}
        />
      )}

      {/* Menu Manager Modal */}
      {prikaziMenuManager && (
        <MenuManager
          meni={meni}
          setMeni={setMeni}
          onClose={() => setPrikaziMenuManager(false)}
          onReset={resetMenuToDefault}
        />
      )}

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Left Column - Tables and Menu */}
        <div className="flex-1">
          <TableManager
            stolovi={stolovi}
            setStolovi={setStolovi}
            racuni={racuni}
            selektovanSto={selektovanSto}
            setSelektovanSto={setSelektovanSto}
            onOpenTable={otvoriModal}
            onDeleteTable={obrisiSto}
            showMenu={prikaziMeni}
            onToggleMenu={() => setPrikaziMeni(!prikaziMeni)}
            onOpenMenuManager={() => setPrikaziMenuManager(true)}
          />
          
          {prikaziMeni && (
            <div>
              {Object.keys(meni).length > 0 ? (
                <Menu
                  onAddItem={dodajArtiklIzMenija}
                  meni={meni}
                />
              ) : (
                <div className="bg-white rounded-xl shadow p-4 text-center">
                  <p className="text-red-500 mb-2">Meni nije učitan!</p>
                  <button
                    onClick={resetMenuToDefault}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    Učitaj podrazumevani meni
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Middle Column - Selected Table */}
        <div className="flex-[2]">
          {selektovanSto ? (
            <div className="bg-white rounded-xl shadow p-4 h-full">
              <h2 className="text-xl md:text-2xl font-bold mb-3 text-blue-700">{selektovanSto}</h2>

              <div className="flex gap-2 mb-4 flex-col sm:flex-row">
                <input
                  type="text"
                  placeholder="Naziv artikla"
                  id="artiklInput"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      const target = e.target;
                      const cenaInput = target.nextElementSibling;
                      const kolicinaInput = target.nextElementSibling?.nextElementSibling;
                      if (target.value) {
                        dodajArtikl(target.value, cenaInput?.value || "0", kolicinaInput?.value || "1");
                        target.value = '';
                        if (cenaInput) cenaInput.value = '';
                        if (kolicinaInput) kolicinaInput.value = '1';
                      }
                    }
                  }}
                  className="border p-2 rounded flex-1 text-sm"
                />
                <input
                  type="number"
                  placeholder="Cena (RSD)"
                  id="cenaInput"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      const target = e.target;
                      const artiklInput = target.previousElementSibling;
                      const kolicinaInput = target.nextElementSibling;
                      if (artiklInput && artiklInput.value) {
                        dodajArtikl(artiklInput.value, target.value, kolicinaInput?.value || "1");
                        artiklInput.value = '';
                        target.value = '';
                        if (kolicinaInput) kolicinaInput.value = '1';
                      }
                    }
                  }}
                  className="border p-2 rounded w-24 text-sm"
                />
                <input
                  type="number"
                  placeholder="Količina"
                  min="1"
                  defaultValue="1"
                  className="border p-2 rounded w-20 text-sm"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      const target = e.target;
                      const artiklInput = target.previousElementSibling?.previousElementSibling;
                      const cenaInput = target.previousElementSibling;
                      if (artiklInput && artiklInput.value) {
                        dodajArtikl(artiklInput.value, cenaInput?.value || "0", target.value);
                        artiklInput.value = '';
                        if (cenaInput) cenaInput.value = '';
                        target.value = '1';
                      }
                    }
                  }}
                />
                <button
                  onClick={() => {
                    const artiklInput = document.getElementById('artiklInput');
                    const cenaInput = document.getElementById('cenaInput');
                    const kolicinaInput = document.querySelector('input[placeholder="Količina"]');
                    if (artiklInput && artiklInput.value) {
                      dodajArtikl(artiklInput.value, cenaInput?.value || "0", kolicinaInput?.value || "1");
                      artiklInput.value = '';
                      if (cenaInput) cenaInput.value = '';
                      if (kolicinaInput) kolicinaInput.value = '1';
                    }
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm"
                >
                  Dodaj
                </button>
              </div>

              <ul className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                {(racuni[selektovanSto]?.artikli || []).map((a, i) => (
                  <li
                    key={i}
                    className="flex justify-between items-center py-2 text-sm"
                  >
                    <span className="flex-1">{a.naziv}</span>
                    <div className="flex items-center gap-2">
                      <span className="w-16 text-right">
                        {a.cena} RSD
                      </span>
                      <div className="flex items-center border rounded">
                        <button
                          onClick={() => {
                            const noviArtikli = [...racuni[selektovanSto].artikli];
                            if (noviArtikli[i].kolicina > 1) {
                              noviArtikli[i].kolicina -= 1;
                              noviArtikli[i].ukupno = noviArtikli[i].kolicina * noviArtikli[i].cena;
                              setRacuni({
                                ...racuni,
                                [selektovanSto]: { artikli: noviArtikli },
                              });
                            }
                          }}
                          className="px-2 py-1 text-gray-600 hover:bg-gray-100"
                        >
                          -
                        </button>
                        <span className="px-2 py-1 min-w-8 text-center">
                          {a.kolicina || 1}
                        </span>
                        <button
                          onClick={() => {
                            const noviArtikli = [...racuni[selektovanSto].artikli];
                            noviArtikli[i].kolicina = (noviArtikli[i].kolicina || 1) + 1;
                            noviArtikli[i].ukupno = noviArtikli[i].kolicina * noviArtikli[i].cena;
                            setRacuni({
                              ...racuni,
                              [selektovanSto]: { artikli: noviArtikli },
                            });
                          }}
                          className="px-2 py-1 text-gray-600 hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>
                      <span className="w-20 text-right font-semibold">
                        {a.ukupno || a.cena} RSD
                      </span>
                      <button
                        onClick={() => {
                          const noviArtikli = racuni[selektovanSto].artikli.filter((_, index) => index !== i);
                          setRacuni({
                            ...racuni,
                            [selektovanSto]: { artikli: noviArtikli },
                          });
                        }}
                        className="text-red-500 hover:text-red-700 text-sm ml-2"
                      >
                        Obriši
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-2">
                <div className="text-lg font-semibold">
                  Ukupno: {(racuni[selektovanSto]?.artikli || []).reduce((s, a) => s + (a.ukupno || a.cena), 0)} RSD
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => otvoriModal(selektovanSto)}
                    className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
                  >
                    Detaljan pregled
                  </button>
                  <button
                    onClick={() => naplatiSto(selektovanSto)}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  >
                    Naplati sto
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow p-4 h-full flex items-center justify-center">
              <p className="text-gray-500 text-center">Izaberi sto da vidiš račun.</p>
            </div>
          )}
        </div>

        {/* Right Column - Revenue */}
        <Revenue
          dnevnaZarada={dnevnaZarada}
          onClearAll={obrisiSve}
        />
      </div>
    </div>
  );
}