import {beforeEach, describe, expect, it} from 'vitest';
import {render, screen, within} from '@testing-library/react';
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

describe('Backlog: add task', () => {
    it('adds a new task to Backlog (UI)', async () => {
        const user = userEvent.setup();
        renderApp();

        const backlogColumn = screen.getByRole('heading', {name: /backlog/i}).closest('div')!;
        const addBtn = within(backlogColumn).getByRole('button', {name: /\+\s*add card/i});
        await user.click(addBtn);

        const input = within(backlogColumn).getByPlaceholderText(/enter task title/i);
        await user.type(input, 'My first task');

        const submit = within(backlogColumn).getByRole('button', {name: /submit/i});
        await user.click(submit);


        await within(backlogColumn).findByText('My first task');
        await screen.findByText(/Active tasks:\s*1/i);
    });

    it('does not add empty task when submitting empty input', async () => {
        const user = userEvent.setup();
        renderApp();

        const backlogColumn = screen.getByRole('heading', {name: /backlog/i}).closest('div')!;
        const addBtn = within(backlogColumn).getByRole('button', {name: /\+\s*add card/i});
        await user.click(addBtn);

        const submit = within(backlogColumn).getByRole('button', {name: /submit/i});
        await user.click(submit);

        const backlogList = within(backlogColumn).getByRole('list');
        const taskLinks = within(backlogList).queryAllByRole('link');
        expect(taskLinks.length).toBe(0);
    });
});
