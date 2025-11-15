import {beforeEach, describe, it} from 'vitest';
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

describe('Task page: edit description', () => {
    it('can open task and save description (UI)', async () => {
        const user = userEvent.setup();
        renderApp();

        const backlog = screen.getByRole('heading', {name: /backlog/i}).closest('div')!;
        await user.click(within(backlog).getByRole('button', {name: /\+\s*add card/i}));
        await user.type(within(backlog).getByPlaceholderText(/enter task title/i), 'Edit me');
        await user.click(within(backlog).getByRole('button', {name: /submit/i}));

        const taskLink = await within(backlog).findByRole('link', {name: 'Edit me'});

        await user.click(taskLink);

        const editBtn = await screen.findByRole('button', {name: /edit/i});
        await user.click(editBtn);

        const textarea = screen.getByPlaceholderText(/type description/i);
        await user.clear(textarea);
        await user.type(textarea, 'Detailed description\nLine 2');
        await user.click(screen.getByRole('button', {name: /save/i}));

        await screen.findByText(/Detailed description/i);
        await screen.findByText(/Line 2/i);

        await user.click(screen.getByLabelText(/close/i));
        await screen.findByRole('heading', {name: /backlog/i});
    });
});
