import {
  SupportTicketSenderRole,
  SupportTicketStatus,
} from '../prisma/generated/enums';

export type StatusTransitions = Record<
  SupportTicketStatus,
  readonly SupportTicketStatus[]
>;
export const ADMIN_STATUS_TRANSITIONS: StatusTransitions = {
  [SupportTicketStatus.open]: [
    SupportTicketStatus.resolved,
    SupportTicketStatus.closed,
  ],
  [SupportTicketStatus.pending]: [
    SupportTicketStatus.resolved,
    SupportTicketStatus.closed,
  ],
  [SupportTicketStatus.resolved]: [SupportTicketStatus.closed],
  [SupportTicketStatus.closed]: [],
};

export const REPLY_STATUS: Record<
  SupportTicketSenderRole,
  SupportTicketStatus
> = {
  [SupportTicketSenderRole.user]: SupportTicketStatus.open,
  [SupportTicketSenderRole.admin]: SupportTicketStatus.pending,
};
