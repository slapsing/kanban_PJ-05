import {useState} from 'react';
import {COLUMN_ORDER, COLUMN_TITLES, ColumnId} from './shared/types';
import {useBoard} from './shared/useBoard';
import {useMoveDropdown} from './shared/useMoveDropdown';
import {Route, Routes} from 'react-router-dom';
import TaskPage from './pages/TaskPage';
import Column from './components/Column';
import {AUTHOR_NAME, CURRENT_YEAR} from './shared/constants';
import UserMenu from './components/UserMenu';

type DragInfo = {
    column: ColumnId;
    taskId: string;
} | null;

export default function App() {
    const {
        board,
        canAddFrom,
        addBacklogTask,
        moveTask,
        reorderInColumn,
        updateTaskDescription,
    } = useBoard();

    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    const [isAddingBacklog, setIsAddingBacklog] = useState(false);
    const [newTitle, setNewTitle] = useState('');

    const [dragging, setDragging] = useState<DragInfo>(null);

    const readyDropdown = useMoveDropdown({
        from: 'backlog',
        to: 'ready',
        board,
        moveTask,
    });

    const inprogressDropdown = useMoveDropdown({
        from: 'ready',
        to: 'inprogress',
        board,
        moveTask,
    });

    const finishedDropdown = useMoveDropdown({
        from: 'inprogress',
        to: 'finished',
        board,
        moveTask,
    });

    const submitBacklog = () => {
        const created = addBacklogTask(newTitle);
        if (!created) return;
        setNewTitle('');
        setIsAddingBacklog(false);
    };

    const handleTaskDragStart = (column: ColumnId, taskId: string) => {
        setDragging({column, taskId});
    };

    const handleTaskDragEnd = () => {
        setDragging(null);
    };

    const handleTaskDropOnTask = (targetColumn: ColumnId, targetTaskId: string) => {
        if (!dragging) return;

        const {column: fromColumn, taskId} = dragging;

        if (fromColumn === targetColumn) {
            reorderInColumn(targetColumn, taskId, targetTaskId);
        } else {
            moveTask(fromColumn, targetColumn, taskId);
        }

        setDragging(null);
    };

    const handleDropOnColumnEnd = (targetColumn: ColumnId) => {
        if (!dragging) return;

        const {column: fromColumn, taskId} = dragging;

        if (fromColumn === targetColumn) {
            reorderInColumn(targetColumn, taskId);
        } else {
            moveTask(fromColumn, targetColumn, taskId);
        }

        setDragging(null);
    };

    const renderExtra = (col: ColumnId) => {
        if (col === 'backlog' && isAddingBacklog) {
            return (
                <li>
                    <input
                        autoFocus
                        className="text-input"
                        placeholder="Enter task title"
                        value={newTitle}
                        onChange={e => setNewTitle(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === 'Enter') submitBacklog();
                            if (e.key === 'Escape') {
                                setIsAddingBacklog(false);
                                setNewTitle('');
                            }
                        }}
                    />
                </li>
            );
        }

        if (col === 'ready' && readyDropdown.isOpen) {
            return (
                <li>
                    <select
                        className="dropdown"
                        defaultValue=""
                        onChange={e => readyDropdown.handleSelect(e.target.value)}
                    >
                        <option value="" disabled>
                            Choose task…
                        </option>
                        {readyDropdown.availableTasks.map(t => (
                            <option key={t.id} value={t.id}>
                                {t.title}
                            </option>
                        ))}
                    </select>
                </li>
            );
        }

        if (col === 'inprogress' && inprogressDropdown.isOpen) {
            return (
                <li>
                    <select
                        className="dropdown"
                        defaultValue=""
                        onChange={e => inprogressDropdown.handleSelect(e.target.value)}
                    >
                        <option value="" disabled>
                            Choose task…
                        </option>
                        {inprogressDropdown.availableTasks.map(t => (
                            <option key={t.id} value={t.id}>
                                {t.title}
                            </option>
                        ))}
                    </select>
                </li>
            );
        }

        if (col === 'finished' && finishedDropdown.isOpen) {
            return (
                <li>
                    <select
                        className="dropdown"
                        defaultValue=""
                        onChange={e => finishedDropdown.handleSelect(e.target.value)}
                    >
                        <option value="" disabled>
                            Choose task…
                        </option>
                        {finishedDropdown.availableTasks.map(t => (
                            <option key={t.id} value={t.id}>
                                {t.title}
                            </option>
                        ))}
                    </select>
                </li>
            );
        }

        return null;
    };

    const renderButton = (col: ColumnId) => {
        if (col === 'backlog') {
            return isAddingBacklog ? (
                <button
                    className="add-btn add-btn--primary"
                    onClick={submitBacklog}
                >
                    Submit
                </button>
            ) : (
                <button
                    className="add-btn add-btn--link"
                    onClick={() => setIsAddingBacklog(true)}
                >
                    + Add card
                </button>
            );
        }

        if (col === 'ready') {
            return (
                <button
                    className="add-btn add-btn--link"
                    disabled={!canAddFrom[col] || readyDropdown.isOpen}
                    onClick={readyDropdown.open}
                >
                    + Add card
                </button>
            );
        }

        if (col === 'inprogress') {
            return (
                <button
                    className="add-btn add-btn--link"
                    disabled={!canAddFrom[col] || inprogressDropdown.isOpen}
                    onClick={inprogressDropdown.open}
                >
                    + Add card
                </button>
            );
        }

        return (
            <button
                className="add-btn add-btn--link"
                disabled={!canAddFrom[col] || finishedDropdown.isOpen}
                onClick={finishedDropdown.open}
            >
                + Add card
            </button>
        );
    };

    const boardView = (
        <section className="columns">
            {COLUMN_ORDER.map(col => (
                <Column
                    key={col}
                    title={COLUMN_TITLES[col]}
                    tasks={board[col]}
                    extraSlot={renderExtra(col)}
                    buttonSlot={renderButton(col)}
                    draggingTaskId={dragging?.taskId ?? null}
                    onTaskDragStart={(taskId) => handleTaskDragStart(col, taskId)}
                    onTaskDrop={targetTaskId => handleTaskDropOnTask(col, targetTaskId)}
                    onTaskDragEnd={handleTaskDragEnd}
                    onColumnDropEmpty={() => handleDropOnColumnEnd(col)}
                />
            ))}
        </section>
    );

    return (
        <div
            className="app"
            onClick={() => setIsUserMenuOpen(false)}
        >
            <header className="header">
                <h1 className="header__title">Awesome Kanban Board</h1>

                <UserMenu
                    isOpen={isUserMenuOpen}
                    onToggle={() => setIsUserMenuOpen(v => !v)}
                />
            </header>

            <main
                className="main"
                onClick={() => setIsUserMenuOpen(false)}
            >
                <Routes>
                    <Route path="/" element={boardView}/>
                    <Route
                        path="/tasks/:id"
                        element={
                            <TaskPage
                                board={board}
                                onSave={updateTaskDescription}
                            />
                        }
                    />
                </Routes>
            </main>

            <footer className="footer">
                <div className="footer__counters">
                    <span>Active tasks: {board.backlog.length}</span>
                    <span>Finished tasks: {board.finished.length}</span>
                </div>
                <div className="footer__copyright">
                    Kanban board by {AUTHOR_NAME}, {CURRENT_YEAR}
                </div>
            </footer>
        </div>
    );
}
