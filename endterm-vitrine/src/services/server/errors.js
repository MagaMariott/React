// What a handler throws to answer with an HTTP-style error.
export class ServerError extends Error {
  /**
   * @param {number} status HTTP-style status: 400, 401, 404, 409, 422, 503
   * @param {string} code short machine-readable reason
   * @param {string} message sentence shown to the user
   * @param {object} [details] extra data, e.g. per-field validation messages
   */
  constructor(status, code, message, details = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function notFound(what, id) {
  return new ServerError(404, "not-found", `${what} ${id} does not exist.`);
}

export function requireActor(body) {
  const actor = body && body.actor;
  if (!actor || !actor.uid) {
    throw new ServerError(401, "unauthenticated", "Log in to change depot records.");
  }
  return actor;
}

export function toId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
