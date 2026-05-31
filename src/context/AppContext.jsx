import { createContext, useContext, useReducer, useEffect } from 'react';
import { reducer } from './reducer';
import { loadState, saveState } from '../utils/storage';
import { createSeedData } from '../utils/seedData';
import { ACTIONS } from './actions';

const StateContext = createContext(null);
const DispatchContext = createContext(null);

const EMPTY_STATE = {
  boards: {},
  lists: {},
  cards: {},
  labels: {},
  ui: {
    currentView: 'home',
    currentBoardId: null,
    activeCardId: null,
    theme: 'dark',
    searchQuery: '',
    isSearchOpen: false,
    isLoading: true,
    filters: { labels: [], priority: [], dueDateStatus: [] },
  },
};

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, EMPTY_STATE);

  // Async initial load — works for both localStorage and Electron IPC
  useEffect(() => {
    loadState().then(saved => {
      const data = saved ?? createSeedData();
      const theme = saved?.theme ?? 'dark';
      dispatch({
        type: ACTIONS.LOAD_INITIAL_DATA,
        payload: {
          boards: data.boards ?? {},
          lists: data.lists ?? {},
          cards: data.cards ?? {},
          labels: data.labels ?? {},
          theme,
        },
      });
    });
  }, []);

  // Persist on every state change (skip while still loading)
  useEffect(() => {
    if (!state.ui.isLoading) {
      saveState(state);
    }
  }, [state]);

  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </StateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(StateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppProvider');
  return ctx;
}

export function useDispatch() {
  const ctx = useContext(DispatchContext);
  if (!ctx) throw new Error('useDispatch must be used inside AppProvider');
  return ctx;
}

export function useBoard(boardId) {
  const { boards, lists, cards } = useAppState();
  const board = boards[boardId];
  return { board, lists, cards };
}

export function useCard(cardId) {
  const { cards, labels, lists } = useAppState();
  return { card: cards[cardId], labels, lists };
}
