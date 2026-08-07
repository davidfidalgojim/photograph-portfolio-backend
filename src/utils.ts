export function getErrorCode(error: unknown) {
  if (!error || typeof error !== "object") {
    return "GENERIC_ERROR";
  }

  const err = error as {
    code?: unknown;
    message?: unknown;
  };

  if (typeof err.code === "string") {
    return err.code;
  }

  if (typeof err.message === "string") {
    return err.message;
  }

  if (
    typeof err.message === "object" &&
    err.message !== null &&
    "code" in err.message
  ) {
    return String((err.message as { code?: unknown }).code);
  }

  return "GENERIC_ERROR";
}