// src/pages/IsotopesList.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { isotopeService, cartService } from '../services/api';
import type { Isotope, IsotopeFilters } from '../services/api';

// Константа для изображения по умолчанию
const DEFAULT_ISOTOPE_IMAGE = '/images/default-isotope.jpg';

const IsotopesList: React.FC = () => {
  const [isotopes, setIsotopes] = useState<Isotope[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cartCount, setCartCount] = useState<number>(0);
  
  const [filters, setFilters] = useState<IsotopeFilters>({
    name: '',
    min_half_life: undefined,
    max_half_life: undefined,
    decay_type: ''
  });

  useEffect(() => {
    loadIsotopes();
  }, [filters]);

  const loadIsotopes = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await isotopeService.getIsotopes(filters);
      setIsotopes(data);
    } catch (err) {
      setError('Ошибка при загрузке данных');
      console.error('Error loading isotopes:', err);
    } finally {
      setLoading(false);
    }
  };

  // Загружаем количество в корзине
  useEffect(() => {
    const loadCartCount = async () => {
      const count = await cartService.getCartCount();
      setCartCount(count);
    };
    loadCartCount();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, name: searchQuery }));
  };

  const handleFilterChange = (key: keyof IsotopeFilters, value: any) => {
    setFilters(prev => ({ 
      ...prev, 
      [key]: value === '' ? undefined : value 
    }));
  };

  const clearFilters = () => {
    setFilters({
      name: '',
      min_half_life: undefined,
      max_half_life: undefined,
      decay_type: ''
    });
    setSearchQuery('');
  };

  // Обработчик клика по корзине
  const handleCartClick = async () => {
    const count = await cartService.getCartCount();
    setCartCount(count);
  };

  // Функция для получения изображения с fallback
  const getIsotopeImage = (isotope: Isotope) => {
    // Если у изотопа нет изображения или URL пустой, используем картинку по умолчанию
    if (!isotope.image_url) {
      return DEFAULT_ISOTOPE_IMAGE;
    }
    return isotope.image_url;
  };

  // Функция для обработки ошибок загрузки изображения
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.target as HTMLImageElement;
    target.src = DEFAULT_ISOTOPE_IMAGE;
  };

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <p>Загрузка изотопов...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Корзина под хедером справа */}
      <div className="cart-container">
        <div className="cart-icon" onClick={handleCartClick} style={{cursor: 'pointer'}}>
          <i className="fas fa-calculator"></i>
          {cartCount > 0 && (
            <span className="cart-count">{cartCount}</span>
          )}
        </div>
      </div>

      {/* Поисковая форма */}
      <div className="search-form">
        <form onSubmit={handleSearch}>
          <input 
            type="text" 
            placeholder="Поиск радиоактивных изотопов..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit">Найти изотопы</button>
        </form>
      </div>

      {/* Дополнительные фильтры */}
      <div style={{ 
        display: 'flex', 
        gap: '15px', 
        justifyContent: 'center', 
        marginBottom: '30px',
        flexWrap: 'wrap',
        alignItems: 'end'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: '14px', marginBottom: '5px', fontWeight: '600' }}>
            Мин. период полураспада (лет)
          </label>
          <input 
            type="number" 
            style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px' }}
            placeholder="0"
            value={filters.min_half_life || ''}
            onChange={(e) => handleFilterChange('min_half_life', e.target.value ? parseFloat(e.target.value) : undefined)}
          />
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: '14px', marginBottom: '5px', fontWeight: '600' }}>
            Макс. период полураспада (лет)
          </label>
          <input 
            type="number" 
            style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px' }}
            placeholder="1000000000"
            value={filters.max_half_life || ''}
            onChange={(e) => handleFilterChange('max_half_life', e.target.value ? parseFloat(e.target.value) : undefined)}
          />
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: '14px', marginBottom: '5px', fontWeight: '600' }}>
            Тип распада
          </label>
          <select 
            style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px' }}
            value={filters.decay_type || ''}
            onChange={(e) => handleFilterChange('decay_type', e.target.value)}
          >
            <option value="">Все типы</option>
            <option value="α">Alpha (α)</option>
            <option value="β">Beta (β)</option>
            <option value="γ">Gamma (γ)</option>
            <option value="β-">Beta- (β-)</option>
            <option value="β+">Beta+ (β+)</option>
          </select>
        </div>
        
        <button 
          onClick={clearFilters}
          style={{ 
            padding: '8px 16px', 
            backgroundColor: '#6c757d', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer',
            height: 'fit-content'
          }}
        >
          Сбросить
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
          <p style={{ marginTop: '10px' }}>Используются демонстрационные данные. Для работы с реальными данными запустите бэкенд.</p>
        </div>
      )}

      <div className="services-container">
        {isotopes.map(isotope => (
          <div key={isotope.id} className="service-card">
            <img 
              src={getIsotopeImage(isotope)} 
              alt={isotope.name}
              onError={handleImageError}
            />
            <h3>{isotope.name}</h3>
            <p className="half-life">Период полураспада: {isotope.half_life} лет</p>
            <p className="decay-type">Тип распада: {isotope.decay_type}</p>
            <p className="application" style={{ minHeight: '60px' }}>{isotope.application}</p>
            
            <div className="card-actions">
              <Link 
                to={`/isotopes/${isotope.id}`} 
                className="details-btn"
              >
                Подробнее
              </Link>
            </div>
          </div>
        ))}
      </div>

      {isotopes.length === 0 && !loading && (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <p>Радиоактивные изотопы не найдены</p>
          <button 
            onClick={clearFilters}
            style={{ 
              marginTop: '10px',
              padding: '8px 16px', 
              backgroundColor: '#14BF96', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Сбросить фильтры
          </button>
        </div>
      )}
    </div>
  );
};

export default IsotopesList;