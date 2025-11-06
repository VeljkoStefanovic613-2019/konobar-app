// App.jsx - Fully Responsive Version with Mobile/Desktop Fix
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
  const [activeView, setActiveView] = useState("tables");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Load menu data on component mount
  useEffect(() => {
    const storedMeni = localStorage.getItem("meni");
    if (!storedMeni || storedMeni === "{}" || storedMeni === "null") {
      setMeni(menuData);
    }
    setIsLoading(false);
  }, []);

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

  const dodajArtikl = (artikl, cena, quantity = 1) => {
    const targetSto = selektovanSto;
    if (!targetSto || !artikl) return;
    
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

    const trenutniArtikli = racuni[targetSto]?.artikli || [];
    const postojecArtikalIndex = trenutniArtikli.findIndex(
      a => a.naziv.toLowerCase() === artikl.toLowerCase()
    );

    if (postojecArtikalIndex !== -1) {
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

  const naplatiSto = (sto) => {
    const iznos = (racuni[sto]?.artikli || []).reduce((s, a) => s + (a.ukupno || a.cena), 0);
    setDnevnaZarada((prev) => prev + iznos);
    const novi = { ...racuni };
    delete novi[sto];
    setRacuni(novi);
    if (selektovanSto === sto) setSelektovanSto(null);
    setModalOpen(false);
  };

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

  const obrisiSve = () => {
    if (window.confirm("Da li sigurno želiš da obrišeš sve račune i zaradu?")) {
      setRacuni({});
      setDnevnaZarada(0);
      setSelektovanSto(null);
      setModalOpen(false);
    }
  };

  const resetMenuToDefault = () => {
    if (window.confirm("Vratiti meni na podrazumevane vrednosti iz menu.json?")) {
      setMeni(menuData);
    }
  };

  const otvoriModal = (sto) => {
    setSelektovanSto(sto);
    // Auto-open modal on mobile, manual open on desktop
    if (window.innerWidth < 1280) {
      setModalOpen(true);
    }
  };

  // Auto-open modal on mobile when table is selected
  useEffect(() => {
    if (selektovanSto && window.innerWidth < 1280) {
      setModalOpen(true);
    }
  }, [selektovanSto]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Učitavanje menija...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 font-sans">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-50 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Header - Responsive */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
          <div className="flex justify-between items-center py-3 sm:py-4">
            {/* Logo Section */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-xl">
                <span className="text-white text-lg sm:text-xl">💼</span>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg sm:text-xl font-bold text-slate-800">Konobarska Aplikacija</h1>
                <p className="text-xs text-slate-500">Moderni sistem za upravljanje restoranom</p>
              </div>
            </div>
            
            {/* Desktop Controls */}
            <div className="hidden lg:flex items-center space-x-2">
              <div className="bg-slate-100 rounded-lg p-1 flex">
                <button
                  onClick={() => setActiveView("tables")}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                    activeView === "tables" 
                      ? "bg-white text-slate-800 shadow-sm" 
                      : "text-slate-600 hover:text-slate-800"
                  }`}
                >
                  🪑 Stolovi
                </button>
                <button
                  onClick={() => setActiveView("menu")}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                    activeView === "menu" 
                      ? "bg-white text-slate-800 shadow-sm" 
                      : "text-slate-600 hover:text-slate-800"
                  }`}
                >
                  📋 Meni
                </button>
              </div>

              <button
                onClick={() => setPrikaziMenuManager(true)}
                className="bg-orange-500 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors font-medium text-sm flex items-center space-x-2"
              >
                <span>🛠️</span>
                <span className="hidden sm:inline">Upravljaj</span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden bg-slate-100 p-2 rounded-lg hover:bg-slate-200 transition-colors"
            >
              <span className="text-slate-700 text-lg">
                {isMobileMenuOpen ? '✕' : '☰'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Sidebar */}
      <div className={`
        fixed top-0 left-0 h-full w-80 bg-white shadow-xl z-50 transform transition-transform duration-300 lg:hidden
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-xl">
              <span className="text-white text-xl">💼</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800">Konobarska Aplikacija</h1>
              <p className="text-xs text-slate-500">Mobile Menu</p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => {
                setActiveView("tables");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left p-3 rounded-lg transition-all ${
                activeView === "tables" 
                  ? "bg-blue-50 text-blue-700 border border-blue-200" 
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center space-x-3">
                <span>🪑</span>
                <span>Pregled Stolova</span>
              </span>
            </button>

            <button
              onClick={() => {
                setActiveView("menu");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left p-3 rounded-lg transition-all ${
                activeView === "menu" 
                  ? "bg-blue-50 text-blue-700 border border-blue-200" 
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center space-x-3">
                <span>📋</span>
                <span>Pregled Menija</span>
              </span>
            </button>

            <button
              onClick={() => {
                setPrikaziMenuManager(true);
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left p-3 rounded-lg bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 transition-colors"
            >
              <span className="flex items-center space-x-3">
                <span>🛠️</span>
                <span>Upravljanje Menijem</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6">
        {/* Stats Bar - Responsive */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 mb-4 sm:mb-6">
          <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">Aktivni stolovi</p>
                <p className="text-lg sm:text-2xl font-bold text-slate-800 mt-1">
                  {Object.keys(racuni).filter(sto => racuni[sto]?.artikli?.length > 0).length}
                </p>
              </div>
              <div className="bg-blue-100 p-2 sm:p-3 rounded-lg sm:rounded-xl">
                <span className="text-blue-600 text-sm sm:text-xl">🪑</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">Današnja zarada</p>
                <p className="text-lg sm:text-2xl font-bold text-green-600 mt-1">{dnevnaZarada} RSD</p>
              </div>
              <div className="bg-green-100 p-2 sm:p-3 rounded-lg sm:rounded-xl">
                <span className="text-green-600 text-sm sm:text-xl">💰</span>
              </div>
            </div>
          </div>
          
          <div className="col-span-2 lg:col-span-1 bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">Ukupno artikala</p>
                <p className="text-lg sm:text-2xl font-bold text-slate-800 mt-1">
                  {Object.values(racuni).reduce((total, racun) => total + (racun.artikli?.length || 0), 0)}
                </p>
              </div>
              <div className="bg-purple-100 p-2 sm:p-3 rounded-lg sm:rounded-xl">
                <span className="text-purple-600 text-sm sm:text-xl">📦</span>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile View Toggle */}
        <div className="lg:hidden mb-4">
          <div className="bg-white rounded-xl p-1 shadow-sm border border-slate-200 flex">
            <button
              onClick={() => setActiveView("tables")}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all text-center ${
                activeView === "tables" 
                  ? "bg-blue-500 text-white shadow-sm" 
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              🪑 Stolovi
            </button>
            <button
              onClick={() => setActiveView("menu")}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all text-center ${
                activeView === "menu" 
                  ? "bg-blue-500 text-white shadow-sm" 
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              📋 Meni
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 sm:gap-6">
          {/* Left Sidebar - Tables */}
          <div className={`xl:col-span-1 ${activeView !== "tables" ? "hidden xl:block" : ""}`}>
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-slate-200 p-3 sm:p-4">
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
            </div>
          </div>

          {/* Main Content Area - Desktop View */}
          <div className={`xl:col-span-2 ${activeView !== "tables" ? "hidden xl:block" : ""}`}>
            {selektovanSto ? (
              <>
                {/* Desktop View - Show detailed table view */}
                <div className="hidden xl:block bg-white rounded-xl sm:rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 h-full">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 sm:mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-1">{selektovanSto}</h2>
                      <p className="text-slate-500 text-sm">Aktivni račun</p>
                    </div>
                    <button
                      onClick={() => setModalOpen(true)}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors font-medium text-sm w-full sm:w-auto"
                    >
                      📊 Detaljan pregled
                    </button>
                  </div>

                  {/* Quick Add Form - Responsive */}
                  <div className="bg-slate-50 rounded-lg sm:rounded-xl p-3 sm:p-4 mb-4 sm:mb-6">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 sm:gap-3">
                      <input
                        type="text"
                        placeholder="Naziv artikla..."
                        className="sm:col-span-2 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        id="artiklInput"
                      />
                      <input
                        type="number"
                        placeholder="Cena (RSD)"
                        className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        id="cenaInput"
                      />
                      <button
                        onClick={() => {
                          const artiklInput = document.getElementById('artiklInput');
                          const cenaInput = document.getElementById('cenaInput');
                          if (artiklInput && artiklInput.value) {
                            dodajArtikl(artiklInput.value, cenaInput?.value || "0", "1");
                            artiklInput.value = '';
                            if (cenaInput) cenaInput.value = '';
                          }
                        }}
                        className="bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium text-sm py-2"
                      >
                        ➕ Dodaj
                      </button>
                    </div>
                  </div>

                  {/* Items List - Responsive */}
                  <div className="space-y-2 sm:space-y-3 max-h-64 sm:max-h-96 overflow-y-auto">
                    {(racuni[selektovanSto]?.artikli || []).map((a, i) => (
                      <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 p-3 bg-white border border-slate-200 rounded-lg sm:rounded-xl hover:bg-slate-50 transition-colors">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-800 truncate">{a.naziv}</p>
                          <p className="text-xs sm:text-sm text-slate-500">{a.cena} RSD po komadu</p>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-4 w-full sm:w-auto">
                          <div className="flex items-center space-x-1 sm:space-x-2 bg-slate-100 rounded-lg p-1">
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
                              className="w-6 h-6 flex items-center justify-center rounded hover:bg-slate-200 transition-colors text-sm"
                            >
                              −
                            </button>
                            <span className="text-sm font-medium w-6 text-center">{a.kolicina || 1}</span>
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
                              className="w-6 h-6 flex items-center justify-center rounded hover:bg-slate-200 transition-colors text-sm"
                            >
                              +
                            </button>
                          </div>
                          <div className="text-right min-w-20">
                            <p className="font-bold text-slate-800 text-sm sm:text-base">{a.ukupno || a.cena} RSD</p>
                          </div>
                          <button
                            onClick={() => {
                              const noviArtikli = racuni[selektovanSto].artikli.filter((_, index) => index !== i);
                              setRacuni({
                                ...racuni,
                                [selektovanSto]: { artikli: noviArtikli },
                              });
                            }}
                            className="text-red-500 hover:text-red-700 transition-colors p-1 flex-shrink-0"
                          >
                            <span className="text-sm">🗑️</span>
                          </button>
                        </div>
                      </div>
                    ))}
                    
                    {(racuni[selektovanSto]?.artikli || []).length === 0 && (
                      <div className="text-center py-8">
                        <div className="text-slate-300 text-4xl mb-2">🍽️</div>
                        <p className="text-slate-500 text-sm sm:text-base">Nema artikala na računu</p>
                        <p className="text-slate-400 text-xs sm:text-sm">Dodajte artikle sa menija ili ručno</p>
                      </div>
                    )}
                  </div>

                  {/* Total and Actions - Responsive */}
                  <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-slate-200">
                    <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
                      <div className="text-center sm:text-left">
                        <p className="text-slate-500 text-sm">Ukupno za naplatu</p>
                        <p className="text-xl sm:text-2xl font-bold text-green-600">
                          {(racuni[selektovanSto]?.artikli || []).reduce((s, a) => s + (a.ukupno || a.cena), 0)} RSD
                        </p>
                      </div>
                      <button
                        onClick={() => naplatiSto(selektovanSto)}
                        className="bg-green-500 text-white px-4 sm:px-6 py-3 rounded-lg hover:bg-green-600 transition-colors font-medium text-sm w-full sm:w-auto"
                      >
                        💳 Naplati sto
                      </button>
                    </div>
                  </div>
                </div>

                {/* Mobile View - Show placeholder when modal is not open */}
                
              </>
            ) : (
              <div className="hidden xl:flex bg-white rounded-xl sm:rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-12 h-full items-center justify-center">
  <div className="text-center">
    <div className="text-slate-300 text-4xl sm:text-6xl mb-3 sm:mb-4">🪑</div>
    <h3 className="text-base sm:text-lg font-medium text-slate-700 mb-2">Izaberite sto</h3>
    <p className="text-slate-500 text-sm">Selektujte sto sa liste da biste videli račun</p>
  </div>
</div>
            )}
          </div>

          {/* Right Sidebar - Menu or Revenue */}
          <div className={`xl:col-span-1 ${activeView !== "menu" ? "hidden xl:block" : "xl:col-span-4"}`}>
            {activeView === "tables" ? (
              <Revenue
                dnevnaZarada={dnevnaZarada}
                onClearAll={obrisiSve}
              />
            ) : (
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-slate-200 p-3 sm:p-4">
                {Object.keys(meni).length > 0 ? (
                  <Menu
                    onAddItem={dodajArtiklIzMenija}
                    meni={meni}
                  />
                ) : (
                  <div className="text-center py-6 sm:py-8">
                    <div className="text-slate-300 text-3xl sm:text-4xl mb-2">📋</div>
                    <p className="text-slate-700 text-sm sm:text-base mb-2">Meni nije učitan</p>
                    <button
                      onClick={resetMenuToDefault}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm w-full sm:w-auto"
                    >
                      Učitaj podrazumevani meni
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Revenue - Always visible on mobile when in tables view */}
          <div className={`xl:hidden ${activeView === "tables" ? "block mt-4" : "hidden"}`}>
            <Revenue
              dnevnaZarada={dnevnaZarada}
              onClearAll={obrisiSve}
            />
          </div>
        </div>
      </main>

      {/* Modals */}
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

      {prikaziMenuManager && (
        <MenuManager
          meni={meni}
          setMeni={setMeni}
          onClose={() => setPrikaziMenuManager(false)}
          onReset={resetMenuToDefault}
        />
      )}
    </div>
  );
}