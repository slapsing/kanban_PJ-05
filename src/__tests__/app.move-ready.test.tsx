import {beforeEach, describe, expect, it} from 'vitest';
import {render, screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter} from 'react-router-dom';
import App from '../App';

function renderApp(path: string = '/') {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <App/>
        </MemoryRouter>
    );
}

beforeEach(() => {
    localStorage.clear();
});

describe('Move task Backlog → Ready', () => {
    it('Ready button disabled when Backlog is empty', () => {
        renderApp();
        const readyColumn = screen.getByRole('heading', {name: /ready/i}).closest('div')!;
        const btn = within(readyColumn).getByRole('button', {name: /\+\s*add card/i});
        expect(btn).toBeDisabled();
    });

    it('moves task from Backlog to Ready via dropdown (UI)', async () => {
        const user = userEvent.setup();
        renderApp();

        const backlogColumn = screen.getByRole('heading', {name: /backlog/i}).closest('div')!;
        await user.click(within(backlogColumn).getByRole('button', {name: /\+\s*add card/i}));
        await user.type(within(backlogColumn).getByPlaceholderText(/enter task title/i), 'Task A');
        await user.click(within(backlogColumn).getByRole('button', {name: /submit/i}));
        await within(backlogColumn).findByText('Task A');

        const readyColumn = screen.getByRole('heading', {name: /ready/i}).closest('div')!;
        const readyAdd = within(readyColumn).getByRole('button', {name: /\+\s*add card/i});
        expect(readyAdd).toBeEnabled();
        await user.click(readyAdd);

        const select = within(readyColumn).getByRole('combobox');
        const taskOption = within(readyColumn).getByRole('option', {name: 'Task A'});
        await user.selectOptions(select, taskOption);

        await within(readyColumn).findByText('Task A');

        await waitFor(() => {
            expect(within(backlogColumn).queryByText('Task A')).not.toBeInTheDocument();
        });
    });
});
