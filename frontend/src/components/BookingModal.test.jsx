import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BookingModal from './BookingModal';
import client from '../api/client';

// Use a fake "post" so the tests never call the real backend.
vi.mock('../api/client', async () => {
  const real = await vi.importActual('../api/client');
  return { ...real, default: { post: vi.fn() } };
});

const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
const event = {
  _id: 'e1', code: 'ROCK-26', name: 'Rock Night', venue: 'Arena', category: 'concert',
  date: tomorrow, price: 500, seatsAvailable: 3,
};

// Show the booking window with fake onClose and onBooked functions.
function showModal() {
  const onBooked = vi.fn();
  render(<BookingModal event={event} onClose={vi.fn()} onBooked={onBooked} />);
  return { onBooked };
}

describe('BookingModal', () => {
  beforeEach(() => {
    client.post.mockReset();
  });

  it('starts at 1 ticket and cannot go below 1', () => {
    showModal();

    expect(screen.getByTitle('One less')).toBeDisabled();
    expect(screen.getByText('1 × ₹500')).toBeInTheDocument();
  });

  it('cannot pick more tickets than the seats left', async () => {
    showModal();
    const plus = screen.getByTitle('One more');

    await userEvent.click(plus);
    await userEvent.click(plus);

    expect(screen.getByText('3 × ₹500')).toBeInTheDocument();
    expect(plus).toBeDisabled(); // only 3 seats are left
  });

  it('books the chosen number of tickets', async () => {
    client.post.mockResolvedValue({ data: {} });
    const { onBooked } = showModal();

    await userEvent.click(screen.getByTitle('One more'));
    await userEvent.click(screen.getByText('Confirm booking'));

    expect(client.post).toHaveBeenCalledWith('/events/e1/book', { tickets: 2 });
    expect(onBooked).toHaveBeenCalled();
  });

  it('shows the error message from the server when booking fails', async () => {
    client.post.mockRejectedValue({ response: { data: { message: 'Only 1 seats are left' } } });
    const { onBooked } = showModal();

    await userEvent.click(screen.getByText('Confirm booking'));

    expect(await screen.findByText('Only 1 seats are left')).toBeInTheDocument();
    expect(onBooked).not.toHaveBeenCalled();
  });
});
