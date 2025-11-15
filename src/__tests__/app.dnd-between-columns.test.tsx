import {beforeEach, describe, expect, it} from 'vitest';
import {fireEvent, render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter} from 'react-router-dom';
import App from '../App';

beforeEach(() => {
    localStorage.clear();
});

const createDataTransfer = () =>
    ({
        data: {} as Record<string, string>,
        setData(type: string, val: string) {
            this.data[type] = val;
        },
        getData(type: string) {
            return this.data[type];
        },
        clearData() {
            this.data = {};
        },
        dropEffect: 'move',
        effectAllowed: 'all',
        files: [],
        items: [],
        types: [],
    } as any);

describe('Drag-and-drop between columns (UI)', () => {
    it('allows dragging a task from Backlog to Finished', async () => {
        const user = userEvent.setup();

        render(
            <MemoryRouter initialEntries={['/']}>
                <App/>
            </MemoryRouter>,
        );

        const backlogHeading = screen.getByRole('heading', {name: 'Backlog'});
        const backlogColumn = backlogHeading.closest('div') as HTMLElement;

        const addButton = within(backlogColumn).getByText('+ Add card');
        await user.click(addButton);

        const input = within(backlogColumn).getByPlaceholderText('Enter task title');
        await user.type(input, 'DnD task');

        const submitButton = within(backlogColumn).getByText('Submit');
        await user.click(submitButton);

        const backlogTaskLink = within(backlogColumn).getByText('DnD task');
        const backlogTaskItem = backlogTaskLink.closest('li') as HTMLElement;

        const finishedHeading = screen.getByRole('heading', {name: 'Finished'});
        const finishedColumn = finishedHeading.closest('div') as HTMLElement;

        const dataTransfer = createDataTransfer();

        fireEvent.dragStart(backlogTaskItem, {dataTransfer});
        fireEvent.dragOver(finishedColumn, {dataTransfer});
        fireEvent.drop(finishedColumn, {dataTransfer});
        fireEvent.dragEnd(backlogTaskItem, {dataTransfer});

        expect(within(backlogColumn).queryByText('DnD task')).toBeNull();

        expect(within(finishedColumn).getByText('DnD task')).toBeInTheDocument();
    });
});
