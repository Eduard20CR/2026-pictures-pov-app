import type { components } from '../../api/schema'

export type CreateEventRequest = components['schemas']['CreateEventRequest']
export type EditEventRequest = components['schemas']['EditEventRequest']
export type AdminEvent = components['schemas']['AdminEventResponse']
export type AdminEventPage = components['schemas']['AdminEventPage']
export type ChangeableEventStatus = components['schemas']['ChangeEventStatusRequest']['status']
export type DeletedEventPage = components['schemas']['DeletedEventPage']
export type EventUsage = components['schemas']['EventUsageResponse']
export type AdminUserPage = components['schemas']['AdminUserPage']
