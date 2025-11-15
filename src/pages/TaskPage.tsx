import React from 'react';
import {Link, useParams} from 'react-router-dom';
import {BoardState, COLUMN_ORDER} from '../shared/types';
import styles from './TaskPage.module.css';
import TaskDescription from '../components/TaskDescription';

type TaskPageProps = {
    board: BoardState;
    onSave: (id: string, description: string) => void;
};

export default function TaskPage({board, onSave}: TaskPageProps) {
    const {id} = useParams<{ id: string }>();

    if (!id) {
        return <div>Task not found</div>;
    }

    let task =
        COLUMN_ORDER.reduce<ReturnType<Array<any>['find']>>((found, col) => {
            if (found) return found;
            return board[col].find(t => t.id === id) ?? null;
        }, null) || null;

    if (!task) {
        return <div>Task not found</div>;
    }

    return (
        <div className={styles.root}>
            <Link
                to="/"
                aria-label="Close"
                className={styles.close}
            >
                ×
            </Link>

            <h2 className={styles.title}>{task.title}</h2>

            <TaskDescription
                description={task.description}
                onSave={next => onSave(task.id, next)}
            />
        </div>
    );
}
