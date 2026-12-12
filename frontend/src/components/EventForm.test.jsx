import { render, screen, fireEvent } from '@testing-library/react';
import EventForm from './EventForm';
import { toDateTimeInput } from '../utils/format';

const DAY = 24 * 60 * 60 * 1000;

// Show the form to edit an event, with a fake onSave function.
function showForm(changes) {
  const event = {
    code: 'rock-26', name: 'Rock Night', venue: 'Arena', category: 'concert',
    date: new Date(Date.now() + DAY), price: 500, seatsAvailable: 100, ...changes,
  };
  const onSave = vi.fn();
  render(<EventForm event={event} onSave={onSave} onCancel={vi.fn()} saving={false} />);
  return { onSave };
}

describe('EventForm', () => {
  it('sends numbers as numbers and the code in capitals', () => {
    const { onSave } = showForm();

    fireEvent.click(screen.getByText('Save changes'));

    const saved = onSave.mock.calls[0][0];
    expect(saved.code).toBe('ROCK-26');
    expect(saved.price).toBe(500);
    expect(saved.seatsAvailable).toBe(100);
  });

  it('does not save an event with a date in the past', () => {
    const { onSave } = showForm();
    const yesterday = toDateTimeInput(new Date(Date.now() - DAY));

    fireEvent.change(screen.getByLabelText('Date and time'), { target: { value: yesterday } });
    // fireEvent.submit skips the browser's own checks, so we test our own check.
    fireEvent.submit(screen.getByText('Save changes').closest('form'));

    expect(screen.getByText('Event date must be in the future')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('sends an empty image URL when the field is left empty', () => {
    const { onSave } = showForm();

    fireEvent.click(screen.getByText('Save changes'));

    expect(onSave.mock.calls[0][0].imageUrl).toBe('');
  });
});
