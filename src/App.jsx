import { useEffect } from 'react';
import { useAppState, useDispatch } from './context/AppContext';
import { ACTIONS } from './context/actions';
import Header from './components/Header/Header';
import Home from './components/Home/Home';
import Board from './components/Board/Board';
import CardDetail from './components/CardDetail/CardDetail';
import Search from './components/Search/Search';
import styles from './App.module.css';

export default function App() {
  const { ui } = useAppState();
  const dispatch = useDispatch();

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.key === '/' || e.key === 'k') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        dispatch({ type: ACTIONS.TOGGLE_SEARCH });
      }
      if (e.key === 'Escape' && ui.activeCardId) {
        dispatch({ type: ACTIONS.CLOSE_CARD });
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [dispatch, ui.activeCardId]);

  if (ui.isLoading) {
    return (
      <div className={styles.loading}>
        <span className={styles.loadingIcon}>▦</span>
        <span className={styles.loadingText}>KanFlow</span>
      </div>
    );
  }

  return (
    <div className={styles.app}>
      <Header />

      <main className={styles.main}>
        {ui.currentView === 'home' ? (
          <Home />
        ) : (
          <Board />
        )}
      </main>

      {ui.activeCardId && <CardDetail />}
      {ui.isSearchOpen && <Search />}
    </div>
  );
}
