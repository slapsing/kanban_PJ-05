import {useEffect, useMemo, useState} from 'react';
import {BoardState, COLUMN_ORDER, ColumnId, Task} from './types';
import {generateId, loadBoard, saveBoard} from './storage';


export function useBoard() {
    const [board, setBoard] = useState<BoardState>(() => loadBoard());


    useEffect(() => {
        saveBoard(board);
    }, [board]);


    const canAddFrom: Record<ColumnId, boolean> = useMemo(
        () => ({
            backlog: true,
            ready: board.backlog.length > 0,
            inprogress: board.ready.length > 0,
            finished: board.inprogress.length > 0,
        }),
        [board],
    );

    const addBacklogTask = (rawTitle: string): Task | null => {
        const title = rawTitle.trim();
        if (!title) return null;

        const task: Task = {id: generateId(), title};
        setBoard(prev => ({
            ...prev,
            backlog: [...prev.backlog, task],
        }));
        return task;
    };

    const moveTask = (from: ColumnId, to: ColumnId, taskId: string) => {
        setBoard(prev => {
            const fromList = prev[from];
            const idx = fromList.findIndex(t => t.id === taskId);
            if (idx === -1) return prev;

            const task = fromList[idx];
            return {
                ...prev,
                [from]: fromList.filter(t => t.id !== taskId),
                [to]: [...prev[to], task],
            };
        });
    };

    const reorderInColumn = (
        column: ColumnId,
        sourceId: string,
        targetId?: string, // если нет, двигаем в конец
    ) => {
        if (sourceId === targetId) return;

        setBoard(prev => {
            const list = prev[column];
            const fromIndex = list.findIndex(t => t.id === sourceId);
            if (fromIndex === -1) return prev;

            const newList = [...list];
            const [moved] = newList.splice(fromIndex, 1);

            let toIndex: number;
            if (!targetId) {
                toIndex = newList.length;
            } else {
                const idx = newList.findIndex(t => t.id === targetId);
                toIndex = idx === -1 ? newList.length : idx;
            }

            newList.splice(toIndex, 0, moved);

            return {
                ...prev,
                [column]: newList,
            };
        });
    };

    const updateTaskDescription = (id: string, description: string) => {
        setBoard(prev => {
            const next: BoardState = {...prev};

            for (const col of COLUMN_ORDER) {
                const idx = next[col].findIndex(t => t.id === id);
                if (idx !== -1) {
                    const task = next[col][idx];
                    next[col] = [
                        ...next[col].slice(0, idx),
                        {...task, description},
                        ...next[col].slice(idx + 1),
                    ];
                    break;
                }
            }

            return next;
        });
    };

    return {
        board,
        canAddFrom,
        addBacklogTask,
        moveTask,
        reorderInColumn,
        updateTaskDescription,
    };
}
