// Platform constants
export const PLATFORM_IOS = 'ios';
export const PLATFORM_ANDROID = 'android';
export const PLATFORM_WEB = 'web';

export const ALL_PLATFORMS = [PLATFORM_IOS, PLATFORM_ANDROID, PLATFORM_WEB];

// Payment gateway constants
export const PAYMENT_GATEWAY_STRIPE = 'stripe';
export const PAYMENT_GATEWAY_KHALTI = 'khalti';
export const PAYMENT_GATEWAY_MANUAL = 'manual';

export const ALL_PAYMENT_GATEWAYS = [
  PAYMENT_GATEWAY_STRIPE,
  PAYMENT_GATEWAY_KHALTI,
  PAYMENT_GATEWAY_MANUAL
];

// Ticket platform types
export const TICKET_PLATFORM_INTERNAL = 'internal';
export const TICKET_PLATFORM_EVENTBRITE = 'eventbrite';
export const TICKET_PLATFORM_TICKETMASTER = 'ticketmaster';
export const TICKET_PLATFORM_CUSTOM = 'custom';

export const ALL_TICKET_PLATFORMS = [
  TICKET_PLATFORM_INTERNAL,
  TICKET_PLATFORM_EVENTBRITE,
  TICKET_PLATFORM_TICKETMASTER,
  TICKET_PLATFORM_CUSTOM
];
