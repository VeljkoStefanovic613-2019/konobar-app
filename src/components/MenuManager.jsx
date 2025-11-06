import React, { useState } from 'react';

export function MenuManager({ meni, setMeni, onClose, onReset }) {
  const [selectedCategory, setSelectedCategory] = useState(Object.keys(meni)[0] || '');
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newCategory, setNewCategory] = useState('');

  const updateItemPrice = (category, index, newPrice) => {
    const updatedMeni = { ...meni };
    updatedMeni[category][index].cena = parseFloat(newPrice) || 0;
    setMeni(updatedMeni);
  };

  const updateItemName = (category, index, newName) => {
    const updatedMeni = { ...meni };
    updatedMeni[category][index].naziv = newName;
    setMeni(updatedMeni);
  };

  const deleteItem = (category, index) => {
    if (window.confirm('Obrisati artikal?')) {
      const updatedMeni = { ...meni };
      updatedMeni[category] = updatedMeni[category].filter((_, i) => i !== index);
      
      // Remove category if empty
      if (updatedMeni[category].length === 0) {
        delete updatedMeni[category];
        setSelectedCategory(Object.keys(updatedMeni)[0] || '');
      }
      
      setMeni(updatedMeni);
    }
  };

  const addNewItem = () => {
    if (!selectedCategory || !newItemName || !newItemPrice) {
      alert('Popuni sva polja!');
      return;
    }
    
    const updatedMeni = { ...meni };
    if (!updatedMeni[selectedCategory]) {
      updatedMeni[selectedCategory] = [];
    }
    
    updatedMeni[selectedCategory].push({
      naziv: newItemName,
      cena: parseFloat(newItemPrice)
    });
    
    setMeni(updatedMeni);
    setNewItemName('');
    setNewItemPrice('');
  };

  const addNewCategory = () => {
    if (!newCategory) {
      alert('Unesi naziv kategorije!');
      return;
    }
    
    if (meni[newCategory]) {
      alert('Kategorija već postoji!');
      return;
    }
    
    const updatedMeni = { ...meni };
    updatedMeni[newCategory] = [];
    setMeni(updatedMeni);
    setSelectedCategory(newCategory);
    setNewCategory('');
  };

  const deleteCategory = (category) => {
    if (window.confirm(`Obrisati kategoriju "${category}" i sve artikle u njoj?`)) {
      const updatedMeni = { ...meni };
      delete updatedMeni[category];
      setMeni(updatedMeni);
      setSelectedCategory(Object.keys(updatedMeni)[0] || '');
    }
  };

  // Export menu to JSON file
  const exportMenu = () => {
    const dataStr = JSON.stringify(meni, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'menu_updated.json';
    link.click();
    
    alert('Meni je izvezen u menu_updated.json fajl!');
  };

  // Import menu from JSON file
  const importMenu = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedMeni = JSON.parse(e.target.result);
        if (window.confirm('Uvoziti novi meni? Ovo će zameniti trenutni meni.')) {
          setMeni(importedMeni);
          setSelectedCategory(Object.keys(importedMeni)[0] || '');
        }
      } catch (error) {
        alert('Greška pri uvozu fajla: ' + error.message);
      }
    };
    reader.readAsText(file);
    
    // Reset file input
    event.target.value = '';
  };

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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-full mx-2 sm:max-w-6xl max-h-[95vh] sm:max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 p-4 sm:p-6 border-b">
          <h1 className="text-xl sm:text-2xl font-bold text-purple-600">🛠️ Upravljanje Menijem</h1>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <button
              onClick={exportMenu}
              className="bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700 text-xs sm:text-sm flex-1 sm:flex-none"
            >
              📥 Izvezi
            </button>
            <label className="bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700 text-xs sm:text-sm cursor-pointer flex-1 sm:flex-none text-center">
              📤 Uvezi
              <input
                type="file"
                accept=".json"
                onChange={importMenu}
                className="hidden"
              />
            </label>
            <button
              onClick={onReset}
              className="bg-orange-600 text-white px-3 py-2 rounded hover:bg-orange-700 text-xs sm:text-sm flex-1 sm:flex-none"
            >
              🔄 Resetuj
            </button>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-xl sm:text-2xl flex-1 sm:flex-none text-center sm:text-left"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 p-4 sm:p-6">
            {/* Categories Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-gray-50 rounded-xl p-3 sm:p-4">
                <h3 className="font-semibold mb-3 text-sm sm:text-base">Kategorije ({Object.keys(meni).length})</h3>
                
                {/* Add New Category */}
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    placeholder="Nova kategorija"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="border p-2 rounded flex-1 text-xs sm:text-sm"
                  />
                  <button
                    onClick={addNewCategory}
                    className="bg-green-600 text-white px-2 sm:px-3 rounded hover:bg-green-700 text-sm"
                  >
                    +
                  </button>
                </div>

                {/* Categories List */}
                <div className="space-y-2 max-h-40 sm:max-h-60 overflow-y-auto">
                  {Object.keys(meni).map((category) => (
                    <div
                      key={category}
                      className={`p-2 sm:p-3 rounded-lg cursor-pointer flex justify-between items-center ${
                        selectedCategory === category
                          ? 'bg-purple-500 text-white'
                          : 'bg-white hover:bg-gray-100'
                      }`}
                    >
                      <span
                        onClick={() => setSelectedCategory(category)}
                        className="flex-1 flex items-center gap-2 min-w-0"
                      >
                        <span className="text-xs sm:text-sm">{getCategoryIcon(category)}</span>
                        <span className="truncate text-xs sm:text-sm">{category}</span>
                      </span>
                      <button
                        onClick={() => deleteCategory(category)}
                        className="text-red-500 hover:text-red-700 text-xs sm:text-sm ml-2 flex-shrink-0"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Items Management */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-xl border p-3 sm:p-4">
                <h3 className="font-semibold mb-4 flex items-center gap-2 text-sm sm:text-base">
                  <span>{getCategoryIcon(selectedCategory)}</span>
                  <span className="truncate">Artikli - {selectedCategory || 'Izaberi kategoriju'}</span>
                  {selectedCategory && (
                    <span className="text-xs sm:text-sm text-gray-500 ml-2 whitespace-nowrap">
                      ({meni[selectedCategory]?.length || 0} artikala)
                    </span>
                  )}
                </h3>

                {/* Add New Item */}
                {selectedCategory && (
                  <div className="flex flex-col sm:flex-row gap-2 mb-4 sm:mb-6 p-3 sm:p-4 bg-gray-50 rounded-lg">
                    <input
                      type="text"
                      placeholder="Naziv artikla"
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      className="border p-2 rounded flex-1 text-xs sm:text-sm"
                    />
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Cena"
                        value={newItemPrice}
                        onChange={(e) => setNewItemPrice(e.target.value)}
                        className="border p-2 rounded w-20 sm:w-32 text-xs sm:text-sm"
                      />
                      <span className="text-gray-500 text-xs sm:text-sm flex items-center whitespace-nowrap">RSD</span>
                    </div>
                    <button
                      onClick={addNewItem}
                      className="bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700 text-xs sm:text-sm"
                    >
                      Dodaj
                    </button>
                  </div>
                )}

                {/* Items List */}
                <div className="max-h-60 sm:max-h-96 overflow-y-auto">
                  {selectedCategory && meni[selectedCategory] ? (
                    <div className="space-y-2 sm:space-y-3">
                      {meni[selectedCategory].map((item, index) => (
                        <div
                          key={index}
                          className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 p-3 border rounded-lg hover:bg-gray-50 bg-white"
                        >
                          <input
                            type="text"
                            value={item.naziv}
                            onChange={(e) => updateItemName(selectedCategory, index, e.target.value)}
                            className="border p-2 rounded flex-1 text-xs sm:text-sm bg-white"
                          />
                          <div className="flex items-center gap-2 justify-between sm:justify-start">
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                value={item.cena}
                                onChange={(e) => updateItemPrice(selectedCategory, index, e.target.value)}
                                className="border p-2 rounded w-16 sm:w-24 text-xs sm:text-sm text-right bg-white"
                              />
                              <span className="text-gray-500 text-xs sm:text-sm whitespace-nowrap">RSD</span>
                            </div>
                            <button
                              onClick={() => deleteItem(selectedCategory, index)}
                              className="bg-red-600 text-white px-2 sm:px-3 py-1 sm:py-2 rounded hover:bg-red-700 text-xs sm:text-sm"
                            >
                              Obriši
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 sm:py-12">
                      <p className="text-gray-500 text-sm sm:text-lg">
                        {selectedCategory ? 'Nema artikala u ovoj kategoriji' : 'Izaberi kategoriju sa strane'}
                      </p>
                      {selectedCategory && (
                        <p className="text-gray-400 text-xs sm:text-sm mt-2">
                          Koristi formu iznad da dodaš novi artikal
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}