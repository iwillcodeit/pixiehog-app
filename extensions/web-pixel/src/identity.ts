export type IdentifyCustomerInput = {
  anonymous: boolean;
  /** Logged-in customer's email, if any. */
  email: string | null | undefined;
  /** `distinct_id` currently held in the shared posthog-js persistence blob. */
  currentDistinctId: unknown;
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

/**
 * Whether the logged-in customer must be identified (by email) at boot. The account wins over any other
 * stored id, identified or not (shared device: the previous customer's id is replaced).
 */
export function shouldIdentifyCustomer(input: IdentifyCustomerInput): boolean {
  return !!input.email && !input.anonymous && input.currentDistinctId !== input.email;
}
