import React, {useRef} from 'react';
import {Link} from 'react-router-dom';
import styles from './TaskItem.module.css';
import type {Task} from '../shared/types';

type TaskItemProps = {
    task: Task;
    isDragging?: boolean;
    onDragStart?: (e: React.DragEvent) => void;
    onDragOver?: (e: React.DragEvent) => void;
    onDrop?: (e: React.DragEvent) => void;
    onDragEnd?: (e: React.DragEvent) => void;
};

const TaskItem: React.FC<TaskItemProps> = ({
                                               task,
                                               isDragging = false,
                                               onDragStart,
                                               onDragOver,
                                               onDrop,
                                               onDragEnd,
                                           }) => {
    const didDragRef = useRef(false);

    const handleDragStart = (e: React.DragEvent) => {
        didDragRef.current = true;

        if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', task.id);
        }

        onDragStart?.(e);
    };

    const handleDragEnd = (e: React.DragEvent) => {
        onDragEnd?.(e);
    };

    const handleClick = (e: React.MouseEvent) => {
        if (didDragRef.current) {
            e.preventDefault();
            e.stopPropagation();
            didDragRef.current = false;
            return;
        }
    };

    return (
        <li
            className={`${styles.item} ${isDragging ? styles.itemDragging : ''}`}
            draggable
            onDragStart={handleDragStart}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onDragEnd={handleDragEnd}
        >
            <Link
                className={styles.link}
                to={`/tasks/${task.id}`}
                onClick={handleClick}
            >
                {task.title}
            </Link>
        </li>
    );
};

export default TaskItem;
