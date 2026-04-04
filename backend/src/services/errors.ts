/** Erreur métier / validation portée jusqu’au contrôleur pour réponse HTTP. */
export class ServiceError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "ServiceError";
  }
}
