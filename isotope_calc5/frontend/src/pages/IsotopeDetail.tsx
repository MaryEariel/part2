// src/pages/IsotopeDetail.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { isotopeService } from '../services/api';
import type { Isotope } from '../services/api';

// Константа для изображения по умолчанию
const DEFAULT_ISOTOPE_IMAGE = '/images/default-isotope.jpg';

const IsotopeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [isotope, setIsotope] = useState<Isotope | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadIsotope = async () => {
      if (!id) {
        setError('ID изотопа не указан');
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        setError('');
        const data = await isotopeService.getIsotope(parseInt(id));
        setIsotope(data);
      } catch (err) {
        setError('Ошибка при загрузке данных изотопа');
        console.error('Error loading isotope:', err);
      } finally {
        setLoading(false);
      }
    };

    loadIsotope();
  }, [id]);

  // Функция для получения изображения с fallback
  const getIsotopeImage = (isotope: Isotope) => {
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
          <p>Загрузка данных изотопа...</p>
        </div>
      </div>
    );
  }

  if (error || !isotope) {
    return (
      <div className="container">
        <div className="alert alert-error">
          {error || 'Изотоп не найден'}
        </div>
        <Link to="/isotopes" style={{ color: '#14BF96' }}>
          ← Вернуться к списку изотопов
        </Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="service-detail">
        <img 
          src={getIsotopeImage(isotope)} 
          alt={isotope.name}
          onError={handleImageError}
        />
        <div className="service-info">
          <h2>{isotope.name}</h2>
          <p><strong>Период полураспада:</strong> {isotope.half_life} лет</p>
          <p><strong>Атомная масса:</strong> {isotope.atomic_mass}</p>
          <p><strong>Тип распада:</strong> {isotope.decay_type}</p>
          <p><strong>Применение:</strong> {isotope.application}</p>
          <p><strong>Описание:</strong> {isotope.description}</p>
          
          <Link to="/isotopes" style={{ color: '#14BF96', display: 'inline-block', marginTop: '20px' }}>
            ← Вернуться к списку изотопов
          </Link>
        </div>
      </div>
    </div>
  );
};

export default IsotopeDetail;