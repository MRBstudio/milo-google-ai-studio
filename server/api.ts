import express, { Router, Request, Response } from 'express';
import { db, addAuditLog } from './db.js';
import { askMiloConcierge } from './gemini.js';

export const apiRouter = Router();

apiRouter.use(express.json());

// Public Drop & Capacity
apiRouter.get('/drop', (req: Request, res: Response) => {
  const drop = db.getDrop();
  const stats = db.getStats();
  res.json({ drop, stats });
});

// Menu Catalog & Provenance
apiRouter.get('/menu', (req: Request, res: Response) => {
  const menu = db.getMenu();
  res.json({ menu });
});

// Create Reservation Hold (Atomic Inventory Lock)
apiRouter.post('/reservations/hold', (req: Request, res: Response) => {
  const { items, customerName, customerPhone, customerEmail, notes, source, idempotencyKey } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'At least one menu item is required.' });
    return;
  }
  if (!customerName || !customerPhone) {
    res.status(400).json({ error: 'Customer name and valid mobile number are required.' });
    return;
  }

  const result = db.createReservationHold({
    items,
    customerName,
    customerPhone,
    customerEmail,
    notes,
    source: source || 'WEB',
    idempotencyKey,
  });

  if (!result.success) {
    res.status(result.code || 400).json({ error: result.error });
    return;
  }

  res.status(201).json({ reservation: result.reservation });
});

// Settle Payment
apiRouter.post('/payments/settle', (req: Request, res: Response) => {
  const { reservationId, gateway, gatewayRefId, cardPanMasked, idempotencyKey } = req.body;

  if (!reservationId) {
    res.status(400).json({ error: 'reservationId is required' });
    return;
  }

  const result = db.settlePayment({
    reservationId,
    gateway: gateway || 'ZARINPAL',
    gatewayRefId,
    cardPanMasked,
    idempotencyKey,
    actor: 'PAYMENT_ADAPTER',
  });

  if (!result.success) {
    res.status(400).json({ error: result.error });
    return;
  }

  res.json({ reservation: result.reservation, ticket: result.ticket });
});

// Boarding Pass Retrieval (by slug or orderNumber)
apiRouter.get('/reservations/:slug', (req: Request, res: Response) => {
  const slug = req.params.slug;
  const reservation = db.getReservationBySlug(slug);

  if (!reservation) {
    res.status(404).json({ error: 'Boarding pass not found' });
    return;
  }

  // Also lookup kitchen status
  const tickets = db.getKitchenTickets();
  const ticket = tickets.find((t) => t.orderId === reservation.id);
  const passport = db.getPassportByPhone(reservation.customerPhone);

  res.json({ reservation, ticket, passport });
});

// Server-Authoritative 1-Time Collection Scan
apiRouter.post('/collections/scan', (req: Request, res: Response) => {
  const { code, staffName } = req.body;

  if (!code) {
    res.status(400).json({ error: 'QR Code or Slug identifier required' });
    return;
  }

  const staff = staffName || 'Staff Verifier';
  const result = db.scanAndCollectOrder(code, staff);

  if (!result.success) {
    res.status(400).json({ error: result.error, alreadyCollected: result.alreadyCollected });
    return;
  }

  res.json({
    alreadyCollected: result.alreadyCollected,
    reservation: result.reservation,
    ticket: result.ticket,
    stamp: result.stamp,
    passport: result.passport,
  });
});

// Kitchen Tickets Queue
apiRouter.get('/kitchen/tickets', (req: Request, res: Response) => {
  const tickets = db.getKitchenTickets();
  res.json({ tickets });
});

// Kitchen Ticket Status Bump
apiRouter.post('/kitchen/tickets/:id/status', (req: Request, res: Response) => {
  const ticketId = req.params.id;
  const { status, staffName } = req.body;

  if (!status) {
    res.status(400).json({ error: 'Status is required' });
    return;
  }

  const result = db.updateKitchenTicketStatus(ticketId, status, staffName || 'Kitchen Expediter');
  if (!result.success) {
    res.status(400).json({ error: result.error });
    return;
  }

  res.json({ ticket: result.ticket });
});

// Passport by Phone
apiRouter.get('/passport/:phone', (req: Request, res: Response) => {
  const phone = req.params.phone;
  const passport = db.getPassportByPhone(phone);

  if (!passport) {
    res.status(404).json({ error: 'No passport found on file for this phone number' });
    return;
  }

  res.json({ passport });
});

// Operator Dashboard Data (Ledger, Invariants, Audits, Reservations)
apiRouter.get('/operator/overview', (req: Request, res: Response) => {
  const drop = db.getDrop();
  const stats = db.getStats();
  const reservations = db.getReservations();
  const tickets = db.getKitchenTickets();
  const auditLogs = db.getAuditLogs();

  res.json({
    drop,
    stats,
    reservations,
    tickets,
    auditLogs,
  });
});

// Operator Update Drop Status
apiRouter.post('/operator/drop/status', (req: Request, res: Response) => {
  const { status, actor } = req.body;
  if (!status) {
    res.status(400).json({ error: 'status is required' });
    return;
  }

  const updatedDrop = db.updateDropStatus(status, actor || 'Founder/Operator');
  res.json({ drop: updatedDrop, stats: db.getStats() });
});

// Operator Toggle Emergency Stop
apiRouter.post('/operator/drop/emergency-stop', (req: Request, res: Response) => {
  const { isStopped, actor } = req.body;
  const updatedDrop = db.toggleEmergencyStop(Boolean(isStopped), actor || 'Founder/Operator');
  res.json({ drop: updatedDrop, stats: db.getStats() });
});

// Concurrency Stress Drill
apiRouter.post('/operator/drill/concurrency', (req: Request, res: Response) => {
  const attempts = Number(req.body.attempts) || 300;
  const result = db.runConcurrencyDrill(attempts);
  res.json({ result, stats: db.getStats() });
});

// Concierge AI Chat
apiRouter.post('/concierge/chat', async (req: Request, res: Response) => {
  try {
    const { message, language } = req.body;
    if (!message) {
      res.status(400).json({ error: 'message is required' });
      return;
    }

    const result = await askMiloConcierge({ message, language });
    res.json(result);
  } catch (err: any) {
    console.error('Error in /concierge/chat:', err);
    res.status(500).json({ error: 'Internal AI Concierge failure' });
  }
});
