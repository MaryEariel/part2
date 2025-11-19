// src/components/Breadcrumbs.tsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter(x => x);

  const breadcrumbNameMap: { [key: string]: string } = {
    'isotopes': 'Изотопы',
  };

  return (
    <nav style={{ margin: '20px 0' }}>
      <Link to="/">Главная</Link>
      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const breadcrumbName = breadcrumbNameMap[name] || name;
        
        return isLast ? (
          <span key={name}> / {breadcrumbName}</span>
        ) : (
          <span key={name}> / <Link to={routeTo}>{breadcrumbName}</Link></span>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;