import {beforeEach, describe, expect, it} from 'vitest';
import {act, renderHook} from '@testing-library/react';
import {useBoard} from '../shared/useBoard';

beforeEach(() => {
    localStorage.clear();
});

describe('useBoard', () => {
    it('initializes with empty board when localStorage is empty', () => {
        const {result} = renderHook(() => useBoard());

        expect(result.current.board.backlog).toHaveLength(0);
        expect(result.current.board.ready).toHaveLength(0);
        expect(result.current.board.inprogress).toHaveLength(0);
        expect(result.current.board.finished).toHaveLength(0);
    });

    it('addBacklogTask adds trimmed task and ignores empty title', () => {
        const {result} = renderHook(() => useBoard());

        let createdTask: ReturnType<typeof result.current.addBacklogTask>;
        act(() => {
            createdTask = result.current.addBacklogTask('   Hello world   ');
        });

        expect(createdTask!).toBeTruthy();
        expect(createdTask!.title).toBe('Hello world');
        expect(result.current.board.backlog).toHaveLength(1);
        expect(result.current.board.backlog[0].title).toBe('Hello world');

        act(() => {
            const empty = result.current.addBacklogTask('   ');
            expect(empty).toBeNull();
        });

        expect(result.current.board.backlog).toHaveLength(1);
    });
});
