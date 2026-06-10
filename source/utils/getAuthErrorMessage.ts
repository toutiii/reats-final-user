import type { ApiErrorCode, ApiErrorResponse } from "@/store/api/types";

const CODE_TO_MESSAGE: Partial<Record<ApiErrorCode, string>> = {
  PHONE_REQUIRED: "Le numéro de téléphone est requis",
  PHONE_INVALID_FORMAT: "Le format du numéro de téléphone est invalide",
  USER_NOT_FOUND: "Aucun compte associé à ce numéro",
  USER_ALREADY_EXISTS: "Un compte existe déjà avec ce numéro",
  ACCOUNT_NOT_ACTIVATED: "Ce compte n'est pas encore activé",
  OTP_INVALID: "Code incorrect, veuillez réessayer",
  OTP_SEND_FAILED: "L'envoi du code a échoué, réessayez plus tard",
  OTP_PROVIDER_ERROR: "L'envoi du code a échoué, réessayez plus tard",
  OTP_DELIVERY_FAILED: "L'envoi du code a échoué, réessayez plus tard",
  VALIDATION_ERROR: "Les informations saisies sont invalides",
  MISSING_PARAMETERS: "Des informations sont manquantes",
  INVALID_DATA: "Les informations saisies sont invalides",
  INTERNAL_SERVER_ERROR: "Une erreur serveur est survenue, réessayez plus tard",
};

const UNKNOWN_MESSAGE = "Une erreur inattendue est survenue";

export const getAuthErrorMessage = (error: unknown): string => {
  if (!error || typeof error !== "object") {
    return UNKNOWN_MESSAGE;
  }

  const err = error as { status?: unknown; data?: ApiErrorResponse };

  if (err.status === "FETCH_ERROR") {
    return "Connexion impossible, vérifiez votre réseau";
  }
  if (err.status === "TIMEOUT_ERROR") {
    return "Le serveur met trop de temps à répondre";
  }
  if (typeof err.status === "number" && err.status >= 500) {
    return CODE_TO_MESSAGE.INTERNAL_SERVER_ERROR as string;
  }

  const code = err.data?.error?.code;
  if (code) {
    return CODE_TO_MESSAGE[code] ?? UNKNOWN_MESSAGE;
  }

  return UNKNOWN_MESSAGE;
};

export const getAuthErrorMessageFromCode = (code: string | null): string => {
  if (!code) {
    return UNKNOWN_MESSAGE;
  }
  return CODE_TO_MESSAGE[code as ApiErrorCode] ?? UNKNOWN_MESSAGE;
};
