import React, {useState} from 'react';
import styles from './Column.module.css';
import TaskItem from './TaskItem';
import type {Task} from '../shared/types';

type ColumnProps = {
    title: string;
    tasks: Task[];
    extraSlot?: React.ReactNode;
    buttonSlot?: React.ReactNode;
    onTaskDragStart?: (taskId: string, e: React.DragEvent) => void;
    onTaskDrop?: (taskId: string) => void;
    onTaskDragEnd?: () => void;
    onColumnDropEmpty?: () => void;
    draggingTaskId?: string | null;
};

const Column: React.FC<ColumnProps> = ({
                                           title,
                                           tasks,
                                           extraSlot,
                                           buttonSlot,
                                           onTaskDragStart,
                                           onTaskDrop,
                                           onTaskDragEnd,
                                           onColumnDropEmpty,
                                           draggingTaskId,
                                       }) => {
    const [isDragOver, setIsDragOver] = useState(false);

    const handleColumnDragOver: React.DragEventHandler<HTMLDivElement> = e => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleColumnDrop: React.DragEventHandler<HTMLDivElement> = e => {
        e.preventDefault();
        setIsDragOver(false);
        if (onColumnDropEmpty) {
            onColumnDropEmpty();
        }
    };

    const handleColumnDragLeave: React.DragEventHandler<HTMLDivElement> = () => {
        setIsDragOver(false);
    };

    return (
        <div
            className={`${styles.root} ${isDragOver ? styles.rootDragOver : ''}`}
            onDragOver={handleColumnDragOver}
            onDrop={handleColumnDrop}
            onDragLeave={handleColumnDragLeave}
        >
            <h2 className={styles.title}>{title}</h2>

            <ul className={styles.list}>
                {tasks.map(task => (
                    <TaskItem
                        key={task.id}
                        task={task}
                        isDragging={draggingTaskId === task.id}
                        onDragStart={e => onTaskDragStart?.(task.id, e)}
                        onDragOver={e => {
                            e.preventDefault();
                        }}
                        onDrop={e => {
                            e.preventDefault();
                            e.stopPropagation();
                            onTaskDrop?.(task.id);
                        }}
                        onDragEnd={() => {
                            setIsDragOver(false);
                            onTaskDragEnd?.();
                        }}
                    />
                ))}

                {extraSlot}
            </ul>

            {buttonSlot}
        </div>
    );
};

export default Column;
