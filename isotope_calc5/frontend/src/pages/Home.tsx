// src/pages/Home.tsx
import React from 'react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  return (
    <div className="container">
      <div style={{ textAlign: 'center', marginTop: '40px' }}>
        <p style={{ fontSize: '18px', marginBottom: '30px' }}>
          Это приложение позволяет рассчитывать остаточную активность радиоактивных изотопов 
          и изучать их свойства.
        </p>
        
        <div style={{ 
          display: 'flex', 
          gap: '20px', 
          justifyContent: 'center', 
          marginTop: '40px',
          flexWrap: 'wrap'
        }}>
          <Link 
            to="/isotopes" 
            style={{
              padding: '15px 30px',
              backgroundColor: '#14BF96',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '5px',
              fontSize: '16px',
              fontWeight: '600'
            }}
          >
            <i className="fas fa-vial me-2"></i>
            Просмотреть изотопы
          </Link>
        </div>

        <div style={{ marginTop: '60px', maxWidth: '800px', margin: '60px auto' }}>
          <h3 style={{ color: '#0B2149', marginBottom: '20px' }}>О проекте</h3>
          <p style={{ fontSize: '16px', lineHeight: '1.6', textAlign: 'left' }}>
            Наш калькулятор предназначен для научных и образовательных целей. 
            Он помогает исследователям и студентам работать с радиоактивными 
            изотопами и понимать процессы радиоактивного распада.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;