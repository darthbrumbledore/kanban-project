import { ACTIONS } from './actions';

export function reducer(state, action) {
  switch (action.type) {

    case ACTIONS.CREATE_BOARD: {
      const { board } = action.payload;
      return { ...state, boards: { ...state.boards, [board.id]: board } };
    }

    case ACTIONS.UPDATE_BOARD: {
      const { boardId, updates } = action.payload;
      return {
        ...state,
        boards: { ...state.boards, [boardId]: { ...state.boards[boardId], ...updates } },
      };
    }

    case ACTIONS.DELETE_BOARD: {
      const { boardId } = action.payload;
      const board = state.boards[boardId];
      const newLists = { ...state.lists };
      const newCards = { ...state.cards };
      board.listIds.forEach(lid => {
        const list = newLists[lid];
        if (list) {
          list.cardIds.forEach(cid => delete newCards[cid]);
          delete newLists[lid];
        }
      });
      const newBoards = { ...state.boards };
      delete newBoards[boardId];
      return {
        ...state,
        boards: newBoards,
        lists: newLists,
        cards: newCards,
        ui: { ...state.ui, currentView: 'home', currentBoardId: null, activeCardId: null },
      };
    }

    case ACTIONS.ADD_LIST: {
      const { list } = action.payload;
      return {
        ...state,
        boards: {
          ...state.boards,
          [list.boardId]: {
            ...state.boards[list.boardId],
            listIds: [...state.boards[list.boardId].listIds, list.id],
          },
        },
        lists: { ...state.lists, [list.id]: list },
      };
    }

    case ACTIONS.UPDATE_LIST: {
      const { listId, updates } = action.payload;
      return {
        ...state,
        lists: { ...state.lists, [listId]: { ...state.lists[listId], ...updates } },
      };
    }

    case ACTIONS.DELETE_LIST: {
      const { listId } = action.payload;
      const list = state.lists[listId];
      const newCards = { ...state.cards };
      list.cardIds.forEach(cid => delete newCards[cid]);
      const newLists = { ...state.lists };
      delete newLists[listId];
      return {
        ...state,
        boards: {
          ...state.boards,
          [list.boardId]: {
            ...state.boards[list.boardId],
            listIds: state.boards[list.boardId].listIds.filter(id => id !== listId),
          },
        },
        lists: newLists,
        cards: newCards,
      };
    }

    case ACTIONS.REORDER_LISTS: {
      const { boardId, source, destination } = action.payload;
      const board = state.boards[boardId];
      const newListIds = [...board.listIds];
      const [removed] = newListIds.splice(source.index, 1);
      newListIds.splice(destination.index, 0, removed);
      return {
        ...state,
        boards: { ...state.boards, [boardId]: { ...board, listIds: newListIds } },
      };
    }

    case ACTIONS.TOGGLE_LIST_COLLAPSED: {
      const { listId } = action.payload;
      return {
        ...state,
        lists: {
          ...state.lists,
          [listId]: { ...state.lists[listId], collapsed: !state.lists[listId].collapsed },
        },
      };
    }

    case ACTIONS.ADD_CARD: {
      const { card } = action.payload;
      return {
        ...state,
        lists: {
          ...state.lists,
          [card.listId]: {
            ...state.lists[card.listId],
            cardIds: [...state.lists[card.listId].cardIds, card.id],
          },
        },
        cards: { ...state.cards, [card.id]: card },
      };
    }

    case ACTIONS.UPDATE_CARD: {
      const { cardId, updates } = action.payload;
      return {
        ...state,
        cards: { ...state.cards, [cardId]: { ...state.cards[cardId], ...updates } },
      };
    }

    case ACTIONS.DELETE_CARD: {
      const { cardId } = action.payload;
      const card = state.cards[cardId];
      const newCards = { ...state.cards };
      delete newCards[cardId];
      return {
        ...state,
        lists: {
          ...state.lists,
          [card.listId]: {
            ...state.lists[card.listId],
            cardIds: state.lists[card.listId].cardIds.filter(id => id !== cardId),
          },
        },
        cards: newCards,
        ui: {
          ...state.ui,
          activeCardId: state.ui.activeCardId === cardId ? null : state.ui.activeCardId,
        },
      };
    }

    case ACTIONS.MOVE_CARD: {
      const { cardId, source, destination } = action.payload;
      const sourceList = state.lists[source.droppableId];
      const destList = state.lists[destination.droppableId];

      if (source.droppableId === destination.droppableId) {
        const newCardIds = [...sourceList.cardIds];
        newCardIds.splice(source.index, 1);
        newCardIds.splice(destination.index, 0, cardId);
        return {
          ...state,
          lists: { ...state.lists, [source.droppableId]: { ...sourceList, cardIds: newCardIds } },
        };
      }

      const sourceCardIds = [...sourceList.cardIds];
      sourceCardIds.splice(source.index, 1);
      const destCardIds = [...destList.cardIds];
      destCardIds.splice(destination.index, 0, cardId);

      return {
        ...state,
        lists: {
          ...state.lists,
          [source.droppableId]: { ...sourceList, cardIds: sourceCardIds },
          [destination.droppableId]: { ...destList, cardIds: destCardIds },
        },
        cards: {
          ...state.cards,
          [cardId]: {
            ...state.cards[cardId],
            listId: destination.droppableId,
            boardId: destList.boardId,
          },
        },
      };
    }

    case ACTIONS.ARCHIVE_CARD: {
      const { cardId } = action.payload;
      return {
        ...state,
        cards: { ...state.cards, [cardId]: { ...state.cards[cardId], archived: true } },
      };
    }

    case ACTIONS.ADD_CHECKLIST: {
      const { cardId, checklist } = action.payload;
      const card = state.cards[cardId];
      return {
        ...state,
        cards: { ...state.cards, [cardId]: { ...card, checklists: [...card.checklists, checklist] } },
      };
    }

    case ACTIONS.UPDATE_CHECKLIST_TITLE: {
      const { cardId, checklistId, title } = action.payload;
      const card = state.cards[cardId];
      return {
        ...state,
        cards: {
          ...state.cards,
          [cardId]: {
            ...card,
            checklists: card.checklists.map(cl => cl.id === checklistId ? { ...cl, title } : cl),
          },
        },
      };
    }

    case ACTIONS.DELETE_CHECKLIST: {
      const { cardId, checklistId } = action.payload;
      const card = state.cards[cardId];
      return {
        ...state,
        cards: {
          ...state.cards,
          [cardId]: { ...card, checklists: card.checklists.filter(cl => cl.id !== checklistId) },
        },
      };
    }

    case ACTIONS.ADD_CHECKLIST_ITEM: {
      const { cardId, checklistId, item } = action.payload;
      const card = state.cards[cardId];
      return {
        ...state,
        cards: {
          ...state.cards,
          [cardId]: {
            ...card,
            checklists: card.checklists.map(cl =>
              cl.id === checklistId ? { ...cl, items: [...cl.items, item] } : cl
            ),
          },
        },
      };
    }

    case ACTIONS.UPDATE_CHECKLIST_ITEM: {
      const { cardId, checklistId, itemId, updates } = action.payload;
      const card = state.cards[cardId];
      return {
        ...state,
        cards: {
          ...state.cards,
          [cardId]: {
            ...card,
            checklists: card.checklists.map(cl =>
              cl.id === checklistId
                ? { ...cl, items: cl.items.map(it => it.id === itemId ? { ...it, ...updates } : it) }
                : cl
            ),
          },
        },
      };
    }

    case ACTIONS.DELETE_CHECKLIST_ITEM: {
      const { cardId, checklistId, itemId } = action.payload;
      const card = state.cards[cardId];
      return {
        ...state,
        cards: {
          ...state.cards,
          [cardId]: {
            ...card,
            checklists: card.checklists.map(cl =>
              cl.id === checklistId
                ? { ...cl, items: cl.items.filter(it => it.id !== itemId) }
                : cl
            ),
          },
        },
      };
    }

    case ACTIONS.ADD_COMMENT: {
      const { cardId, comment } = action.payload;
      const card = state.cards[cardId];
      return {
        ...state,
        cards: { ...state.cards, [cardId]: { ...card, comments: [...card.comments, comment] } },
      };
    }

    case ACTIONS.DELETE_COMMENT: {
      const { cardId, commentId } = action.payload;
      const card = state.cards[cardId];
      return {
        ...state,
        cards: {
          ...state.cards,
          [cardId]: { ...card, comments: card.comments.filter(c => c.id !== commentId) },
        },
      };
    }

    case ACTIONS.CREATE_LABEL: {
      const { label } = action.payload;
      return { ...state, labels: { ...state.labels, [label.id]: label } };
    }

    case ACTIONS.UPDATE_LABEL: {
      const { labelId, updates } = action.payload;
      return {
        ...state,
        labels: { ...state.labels, [labelId]: { ...state.labels[labelId], ...updates } },
      };
    }

    case ACTIONS.DELETE_LABEL: {
      const { labelId } = action.payload;
      const newLabels = { ...state.labels };
      delete newLabels[labelId];
      const newCards = {};
      Object.entries(state.cards).forEach(([id, card]) => {
        newCards[id] = { ...card, labelIds: card.labelIds.filter(l => l !== labelId) };
      });
      return { ...state, labels: newLabels, cards: newCards };
    }

    case ACTIONS.SET_CURRENT_BOARD: {
      return {
        ...state,
        ui: {
          ...state.ui,
          currentView: 'board',
          currentBoardId: action.payload.boardId,
          filters: { labels: [], priority: [], dueDateStatus: [] },
        },
      };
    }

    case ACTIONS.GO_HOME: {
      return {
        ...state,
        ui: { ...state.ui, currentView: 'home', currentBoardId: null, activeCardId: null },
      };
    }

    case ACTIONS.SET_ACTIVE_CARD: {
      return { ...state, ui: { ...state.ui, activeCardId: action.payload.cardId } };
    }

    case ACTIONS.CLOSE_CARD: {
      return { ...state, ui: { ...state.ui, activeCardId: null } };
    }

    case ACTIONS.TOGGLE_THEME: {
      const theme = state.ui.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', theme);
      return { ...state, ui: { ...state.ui, theme } };
    }

    case ACTIONS.SET_SEARCH_QUERY: {
      return { ...state, ui: { ...state.ui, searchQuery: action.payload.query } };
    }

    case ACTIONS.TOGGLE_SEARCH: {
      return {
        ...state,
        ui: {
          ...state.ui,
          isSearchOpen: !state.ui.isSearchOpen,
          searchQuery: '',
        },
      };
    }

    case ACTIONS.SET_FILTERS: {
      return {
        ...state,
        ui: { ...state.ui, filters: { ...state.ui.filters, ...action.payload } },
      };
    }

    case ACTIONS.CLEAR_FILTERS: {
      return {
        ...state,
        ui: { ...state.ui, filters: { labels: [], priority: [], dueDateStatus: [] } },
      };
    }

    case ACTIONS.IMPORT_DATA: {
      const { boards, lists, cards, labels } = action.payload;
      return { ...state, boards, lists, cards, labels };
    }

    case ACTIONS.LOAD_INITIAL_DATA: {
      const { boards, lists, cards, labels, theme } = action.payload;
      document.documentElement.setAttribute('data-theme', theme);
      return {
        ...state,
        boards,
        lists,
        cards,
        labels,
        ui: { ...state.ui, theme, isLoading: false },
      };
    }

    default:
      return state;
  }
}
