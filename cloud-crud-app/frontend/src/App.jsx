import React from 'react';
import Items from './components/Items';

const App = () => {
  return (
    <div style={styles.container}>
      {/* Navbar */}
      <nav style={styles.navbar}>
        <div style={styles.navContent}>
          <h1 style={styles.navTitle}>Toko Online </h1>
          <span style={styles.navBadge}>v1.0</span>
        </div>
      </nav>

      {/* Main Content */}
      <main style={styles.main}>
        <Items />
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <p>Komputasi Awan 2026</p>
      </footer>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f4f5f7',
    fontFamily: "'Public Sans', sans-serif",
    margin: 0,
  },
  navbar: {
    background: '#ff7300',
    padding: '16px 0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
  },
  navContent: {
    maxWidth: '960px',
    margin: '0 auto',
    padding: '0 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navTitle: {
    color: '#fff',
    fontSize: '20px',
    fontWeight: '700',
    margin: 0,
    letterSpacing: '-0.3px',
  },
  navBadge: {
    background: '#4a2008',
    color: '#c7d2fe',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
  },
  main: {
    maxWidth: '960px',
    margin: '32px auto',
    padding: '0 24px',
  },
  footer: {
    textAlign: 'center',
    padding: '24px',
    color: '#9ca3af',
    fontSize: '13px',
  },
};

export default App;
