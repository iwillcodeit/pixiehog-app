const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Anonymous ids — the pixel's `uuidv7()` and posthog-js's own anonymous `distinct_id` — are UUIDs.
 * Anything else (an email set by the pixel's `setDistinctId`, a customer id set by the theme's
 * `posthog.identify`) is an identified id.
 */
export function isIdentifiedDistinctId(distinctId: unknown): boolean {
  return typeof distinctId === 'string' && distinctId !== '' && !UUID_REGEX.test(distinctId);
}

export type IdentifyCustomerInput = {
  anonymous: boolean;
  /** Logged-in customer's email, if any. */
  email: string | null | undefined;
  /** `distinct_id` currently held in the shared posthog-js persistence blob. */
  currentDistinctId: unknown;
  /**
   * `true` before each event: only promote an anonymous (UUID) id, never replace an identity already
   * set mid-page (e.g. by the theme's posthog-js). `false` at boot, where the logged-in account wins
   * (shared device: previous customer's id is replaced).
   */
  fromAnonymousOnly: boolean;
};

export type IdentifyTypedEmailInput = {
  anonymous: boolean;
  /** Email submitted at checkout or in a storefront form. */
  typedEmail: string | null | undefined;
  /** Logged-in customer's email, if any. */
  customerEmail: string | null | undefined;
  currentDistinctId: unknown;
};

/**
 * Whether an email typed at checkout / in a form may identify the visitor (and be `$set` as `email`).
 * Only for guests: a logged-in customer is identified by their account email, and every event carries
 * that account's details, so switching the identity to a different typed email would push the account's
 * details onto the typed email's profile (and flip back to the account on the next identify).
 */
export function shouldIdentifyTypedEmail(input: IdentifyTypedEmailInput): boolean {
  return (
    !!input.typedEmail &&
    !input.anonymous &&
    !input.customerEmail &&
    input.currentDistinctId !== input.typedEmail
  );
}

/** Whether the logged-in customer must be identified (by email) before the next event is sent. */
export function shouldIdentifyCustomer(input: IdentifyCustomerInput): boolean {
  if (!input.email || input.anonymous || input.currentDistinctId === input.email) {
    return false;
  }
  return !(input.fromAnonymousOnly && isIdentifiedDistinctId(input.currentDistinctId));
}
