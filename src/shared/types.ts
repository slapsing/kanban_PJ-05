export type ColumnId = 'backlog' | 'ready' | 'inprogress' | 'finished';

export const COLUMN_ORDER: ColumnId[] = ['backlog', 'ready', 'inprogress', 'finished'];
export const COLUMN_TITLES: Record<ColumnId, string> = {
    backlog: 'Backlog',
    ready: 'Ready',
    inprogress: 'In progress',
    finished: 'Finished',
};

export interface Task {
    id: string;
    title: string;
    description?: string;
}

export type BoardState = Record<ColumnId, Task[]>;
