// src/components/Navbar.tsx
import React from 'react';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';

const MyNavbar: React.FC = () => {
  const location = useLocation();

  return (
    <>
      {/* Верхний заголовок как в бэкенде */}
      <div className="header">
        <h1>Расчет периода полураспада радиоактивного изотопа</h1>
        <Link to="/" className="home-link">
          <i className="fas fa-home"></i>
        </Link>
      </div>

      {/* Навигационная панель с ссылками */}
      <Navbar expand="lg" className="bg-custom-header">
        <Container>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="mx-auto">
              <Nav.Link 
                as={Link} 
                to="/" 
                className={location.pathname === '/' ? 'text-white active' : 'text-white'}
              >
                <i className="fas fa-home me-1"></i> Главная
              </Nav.Link>
              <Nav.Link 
                as={Link} 
                to="/isotopes" 
                className={location.pathname === '/isotopes' ? 'text-white active' : 'text-white'}
              >
                <i className="fas fa-vial me-1"></i> Изотопы
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </>
  );
};

export default MyNavbar;