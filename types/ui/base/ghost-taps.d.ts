/** Call before anything else listens for taps on the page. @param {Pick<Document, 'addEventListener'>} [page] */
export function guardGhostTaps(page?: Pick<Document, "addEventListener">): void;
