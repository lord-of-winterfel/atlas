import { createContext, useContext, useReducer, useEffect } from 'react';

const AppContext = createContext(null);

const THEME_KEY = 'atlas-theme';

function themeReducer(theme, action) {
  switch (action.type) {
    case 'SET_THEME':
      return action.payload;
    case 'TOGGLE_THEME':
      return theme === 'light' ? 'dark' : 'light';
    default:
      return theme;
  }
}

function filterReducer(state, action) {
  switch (action.type) {
    case 'SET_SEARCH':
      return { ...state, search: action.payload };
    case 'SET_REGION':
      return { ...state, region: action.payload };
    case 'CLEAR_FILTERS':
      return { search: '', region: '' };
    default:
      return state;
  }
}

function combinedReducer(state, action) {
  if (action.type.startsWith('THEME_')) {
    const themeAction = { ...action, type: action.type.replace('THEME_', '') };
    return { ...state, theme: themeReducer(state.theme, themeAction) };
  }
  if (['SET_SEARCH', 'SET_REGION', 'CLEAR_FILTERS'].includes(action.type)) {
    return { ...state, filters: filterReducer(state.filters, action) };
  }
  return state;
}

const initialState = {
  theme: 'light',
  filters: { search: '', region: '' },
};

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(combinedReducer, initialState);

  useEffect(() => {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') {
      dispatch({ type: 'SET_THEME', payload: stored });
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(THEME_KEY, state.theme);
  }, [state.theme]);

  const setTheme = (theme) => dispatch({ type: 'THEME_SET_THEME', payload: theme });
  const toggleTheme = () => dispatch({ type: 'THEME_TOGGLE_THEME' });
  const setSearch = (value) => dispatch({ type: 'SET_SEARCH', payload: value });
  const setRegion = (value) => dispatch({ type: 'SET_REGION', payload: value });
  const clearFilters = () => dispatch({ type: 'CLEAR_FILTERS' });

  const value = {
    theme: state.theme,
    filters: state.filters,
    setTheme,
    toggleTheme,
    setSearch,
    setRegion,
    clearFilters,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
