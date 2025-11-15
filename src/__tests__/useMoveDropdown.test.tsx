import {describe, expect, it, vi} from 'vitest';
import {act, renderHook} from '@testing-library/react';
import {useMoveDropdown} from '../shared/useMoveDropdown';
import type {BoardState} from '../shared/types';

const makeBoard = (): BoardState => ({
    backlog: [
        {id: 'b1', title: 'Backlog 1'},
        {id: 'b2', title: 'Backlog 2'},
    ],
    ready: [
        {id: 'r1', title: 'Ready 1'},
    ],
    inprogress: [
        {id: 'p1', title: 'Progress 1'},
    ],
    finished: [],
});

describe('useMoveDropdown', () => {
    it('exposes availableTasks from "from" column', () => {
        const board = makeBoard();
        const moveTask = vi.fn();

        const {result} = renderHook(() =>
            useMoveDropdown({
                from: 'backlog',
                to: 'ready',
                board,
                moveTask,
            }),
        );

        expect(result.current.isOpen).toBe(false);
        expect(result.current.availableTasks).toHaveLength(2);
        expect(result.current.availableTasks[0].title).toBe('Backlog 1');
    });

    it('open() toggles isOpen and handleSelect() calls moveTask & closes dropdown', () => {
        const board = makeBoard();
        const moveTask = vi.fn();

        const {result} = renderHook(() =>
            useMoveDropdown({
                from: 'backlog',
                to: 'ready',
                board,
                moveTask,
            }),
        );

        expect(result.current.isOpen).toBe(false);

        act(() => {
            result.current.open();
        });
        expect(result.current.isOpen).toBe(true);

        act(() => {
            result.current.handleSelect('');
        });
        expect(moveTask).not.toHaveBeenCalled();
        expect(result.current.isOpen).toBe(true); // всё ещё открыт

        act(() => {
            result.current.handleSelect('b1');
        });

        expect(moveTask).toHaveBeenCalledTimes(1);
        expect(moveTask).toHaveBeenCalledWith('backlog', 'ready', 'b1');
        expect(result.current.isOpen).toBe(false);
    });
});
