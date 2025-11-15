import {BoardState, COLUMN_ORDER, Task} from './types';

const STORAGE_KEY = 'kanban-board-v1';

export const emptyBoard = (): BoardState => ({
    backlog: [], ready: [], inprogress: [], finished: [],
});

export function loadBoard(): BoardState {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyBoard();
    try {
        const parsed = JSON.parse(raw) as Partial<BoardState>;
        const state = emptyBoard();
        for (const col of COLUMN_ORDER) {
            const list = parsed?.[col];
            state[col] = Array.isArray(list) ? (list.filter(Boolean) as Task[]) : [];
        }
        return state;
    } catch {
        return emptyBoard();
    }
}

export function saveBoard(state: BoardState) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function generateId(): string {
    return `${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
}
