import { SupportTicket } from '../models/SupportTicket.js';
import { RequestError } from '../utils/RequestError.js';
import { beginAudit, finishAudit } from './auditService.js';

const summaryFields = 'category subject status createdAt updatedAt';
const detailFields = summaryFields + ' message +responses';

function ticketSummary({ id, category, subject, status, createdAt, updatedAt }) {
  return { id, category, subject, status, createdAt, updatedAt };
}

function ticketDetail(ticket, admin) {
  return {
    ...ticketSummary(ticket),
    message: ticket.message,
    responses: ticket.responses.map(({ message, createdAt }) => ({ message, createdAt })),
    ...(admin ? { userId: String(ticket.userId) } : {}),
  };
}

async function listTickets(filter, { page, limit }) {
  const [tickets, totalResults] = await Promise.all([
    SupportTicket.find(filter).select(summaryFields).sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit).limit(limit),
    SupportTicket.countDocuments(filter),
  ]);
  return {
    tickets: tickets.map(ticketSummary),
    pagination: { page, limit, totalResults, totalPages: Math.ceil(totalResults / limit) },
  };
}

async function findTicket(filter, fields) {
  const ticket = await SupportTicket.findOne(filter).select(fields);
  if (!ticket) throw new RequestError(404, 'Support ticket not found.');
  return ticket;
}

export function listOwnSupportTickets(userId, query) {
  return listTickets({ userId }, query);
}

export function listAdminSupportTickets({ category, status, ...paging }) {
  return listTickets({ ...(category ? { category } : {}), ...(status ? { status } : {}) }, paging);
}

export async function getOwnSupportTicket(userId, ticketId) {
  return ticketDetail(await findTicket({ _id: ticketId, userId }, detailFields), false);
}

export async function getAdminSupportTicket(ticketId) {
  return ticketDetail(await findTicket({ _id: ticketId }, detailFields + ' userId'), true);
}

export async function createSupportTicket(userId, { category, subject, message }) {
  return ticketDetail(await SupportTicket.create({ userId, category, subject, message }), false);
}

async function prepareTicketUpdate(ticketId) {
  const ticket = await findTicket({ _id: ticketId }, detailFields + ' userId +auditId');
  if (ticket.auditId) await finishAudit(ticket.auditId, 'complete');
  return ticket;
}

async function applyTicketUpdate(ticket, auditFields, update) {
  // Keep an audit intent before the ticket write on standalone MongoDB. The ticket's
  // audit reference lets a later retry finalize a write that already succeeded.
  const audit = await beginAudit({
    ...auditFields, resourceId: ticket.id,
  });
  const updated = await SupportTicket.findOneAndUpdate(
    { _id: ticket.id, auditId: ticket.auditId ?? null },
    { ...update, $set: { ...update.$set, auditId: audit._id } },
    { returnDocument: 'after', runValidators: true },
  ).select(detailFields + ' userId');
  await finishAudit(audit._id, updated ? 'complete' : 'conflict');
  if (!updated) throw new RequestError(409, 'This ticket changed. Try again after reviewing it.');
  return ticketDetail(updated, true);
}

export async function changeSupportTicketStatus(actorId, ticketId, status) {
  const ticket = await prepareTicketUpdate(ticketId);
  if (ticket.status === status) return ticketDetail(ticket, true);
  return applyTicketUpdate(ticket, {
    actorId, action: 'supportTicket.status', supportStatusChange: { previousStatus: ticket.status, newStatus: status },
  }, { $set: { status } });
}

export async function respondToSupportTicket(actorId, ticketId, { message, submissionId }) {
  const ticket = await prepareTicketUpdate(ticketId);
  const existing = ticket.responses.find((response) => response.submissionId === submissionId);
  if (existing) {
    if (existing.message !== message) throw new RequestError(409, 'This response was already submitted with different text.');
    return ticketDetail(ticket, true);
  }
  return applyTicketUpdate(ticket, { actorId, action: 'supportTicket.respond' }, {
    $push: { responses: { message, submissionId, createdAt: new Date() } },
  });
}
