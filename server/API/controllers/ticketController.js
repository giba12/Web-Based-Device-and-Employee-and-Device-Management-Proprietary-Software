import Ticket from '../models/Ticket.js';

// Create a new ticket (any logged-in user)
export const createTicket = async (req, res) => {
  try {
    const { title, description } = req.body;
    const newTicket = new Ticket({
      title,
      description,
      status: 'open',
      createdBy: req.user._id
    });
    const savedTicket = await newTicket.save();
    res.status(201).json({ success: true, ticket: savedTicket });
  } catch (err) {
    console.error('createTicket error:', err);
    res.status(500).json({ success: false, message: 'Failed to create ticket' });
  }
};

// Get all tickets (Admin/IT only)
export const getAllTickets = async (req, res) => {
  try {
    const tickets = await Ticket
      .find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, tickets });
  } catch (err) {
    console.error('getAllTickets error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch tickets' });
  }
};

// Update the status of a ticket (Admin/IT only)
export const updateTicketStatus = async (req, res) => {
  try {
    const { id } = req.params; 
    const { status } = req.body;

    const normalized = status.toLowerCase(); // ✅ normalize casing
    const allowed = ['open', 'in_progress', 'resolved'];

    if (!allowed.includes(normalized)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const updated = await Ticket.findByIdAndUpdate(
      id,
      { status: normalized },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    res.json({ success: true, ticket: updated });
  } catch (err) {
    console.error('updateTicketStatus error:', err);
    res.status(500).json({ success: false, message: 'Failed to update ticket status' });
  }
};
