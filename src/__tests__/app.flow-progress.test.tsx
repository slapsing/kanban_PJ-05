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

describe('Full flow: Backlog → Ready → In progress → Finished', () => {
    it('moves task across all columns (UI)', async () => {
        const user = userEvent.setup();
        renderApp();

        const backlog = screen.getByRole('heading', {name: /backlog/i}).closest('div')!;
        const ready = screen.getByRole('heading', {name: /ready/i}).closest('div')!;
        const inprogress = screen.getByRole('heading', {name: /in progress/i}).closest('div')!;
        const finished = screen.getByRole('heading', {name: /finished/i}).closest('div')!;

        expect(within(ready).getByRole('button', {name: /\+\s*add card/i})).toBeDisabled();
        expect(within(inprogress).getByRole('button', {name: /\+\s*add card/i})).toBeDisabled();
        expect(within(finished).getByRole('button', {name: /\+\s*add card/i})).toBeDisabled();

        await user.click(within(backlog).getByRole('button', {name: /\+\s*add card/i}));
        await user.type(within(backlog).getByPlaceholderText(/enter task title/i), 'Pipeline');
        await user.click(within(backlog).getByRole('button', {name: /submit/i}));
        await within(backlog).findByText('Pipeline');

        const readyAdd = within(ready).getByRole('button', {name: /\+\s*add card/i});
        expect(readyAdd).toBeEnabled();
        await user.click(readyAdd);
        const readySelect = within(ready).getByRole('combobox');
        await user.selectOptions(readySelect, within(ready).getByRole('option', {name: 'Pipeline'}));
        await within(ready).findByText('Pipeline');

        const inAdd = within(inprogress).getByRole('button', {name: /\+\s*add card/i});
        expect(inAdd).toBeEnabled();
        await user.click(inAdd);
        const inSelect = within(inprogress).getByRole('combobox');
        await user.selectOptions(inSelect, within(inprogress).getByRole('option', {name: 'Pipeline'}));
        await within(inprogress).findByText('Pipeline');

        const fAdd = within(finished).getByRole('button', {name: /\+\s*add card/i});
        expect(fAdd).toBeEnabled();
        await user.click(fAdd);
        const fSelect = within(finished).getByRole('combobox');
        await user.selectOptions(fSelect, within(finished).getByRole('option', {name: 'Pipeline'}));
        await within(finished).findByText('Pipeline');

        await waitFor(() => {
            expect(within(backlog).queryByText('Pipeline')).not.toBeInTheDocument();
            expect(within(ready).queryByText('Pipeline')).not.toBeInTheDocument();
            expect(within(inprogress).queryByText('Pipeline')).not.toBeInTheDocument();
        });

        await screen.findByText(/Active tasks:\s*0/i);
        await screen.findByText(/Finished tasks:\s*1/i);
    });
});
