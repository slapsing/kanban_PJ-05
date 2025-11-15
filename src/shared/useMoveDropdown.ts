import {useState} from 'react';
import type {BoardState, ColumnId, Task} from './types';

type Args = {
    from: ColumnId;
    to: ColumnId;
    board: BoardState;
    moveTask: (from: ColumnId, to: ColumnId, taskId: string) => void;
};

export function useMoveDropdown({from, to, board, moveTask}: Args) {
    const [isOpen, setIsOpen] = useState(false);

    const availableTasks: Task[] = board[from];

    const open = () => setIsOpen(true);

    const handleSelect = (taskId: string) => {
        if (!taskId) return;
        moveTask(from, to, taskId);
        setIsOpen(false);
    };

    return {
        isOpen,
        open,
        handleSelect,
        availableTasks,
    };
}
