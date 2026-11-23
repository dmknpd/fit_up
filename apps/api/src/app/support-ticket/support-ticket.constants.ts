import {
  SupportTicketSenderRole,
  SupportTicketStatus,
} from '../prisma/generated/enums';

export type StatusTransitions = Record<
  SupportTicketStatus,
  readonly SupportTicketStatus[]
>;
export const USER_STATUS_TRANSITIONS: StatusTransitions = {
  [SupportTicketStatus.open]: [SupportTicketStatus.closed],
  [SupportTicketStatus.pending]: [SupportTicketStatus.closed],
  [SupportTicketStatus.resolved]: [SupportTicketStatus.closed],
  [SupportTicketStatus.closed]: [],
};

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

export const STATUS_TRANSITIONS: Record<
  SupportTicketSenderRole,
  StatusTransitions
> = {
  [SupportTicketSenderRole.user]: USER_STATUS_TRANSITIONS,
  [SupportTicketSenderRole.admin]: ADMIN_STATUS_TRANSITIONS,
};

export const REPLY_STATUS: Record<
  SupportTicketSenderRole,
  SupportTicketStatus
> = {
  [SupportTicketSenderRole.user]: SupportTicketStatus.open,
  [SupportTicketSenderRole.admin]: SupportTicketStatus.pending,
};
