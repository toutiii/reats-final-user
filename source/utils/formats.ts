import {
    AsYouType,
    CountryCode,
    parsePhoneNumberFromString,
  } from "libphonenumber-js";

  /** Formate un montant en euros (format français : « 12,50 € »). */
  export const formatPrice = (amount: number): string =>
    new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);

  type PhoneNumberFormatResult = {
    isValid: boolean;
    formattedNumber: string | null;
    countryCallingCode: string | null;
    completeInternationalNumber: string | null;
  };

  export const toE164 = (
    phoneNumber: string,
    countryCode: string,
  ): string | null => {
    try {
      const parsed = parsePhoneNumberFromString(
        phoneNumber,
        countryCode as CountryCode,
      );
      return parsed?.number ?? null;
    } catch {
      return null;
    }
  };

  export const formatPhoneNumber = (
    phoneNumber: string,
    countryCode: CountryCode,
  ): PhoneNumberFormatResult => {
    try {
      const parsedNumber = parsePhoneNumberFromString(phoneNumber, countryCode);
      const isTyping = new AsYouType(countryCode).input(phoneNumber);

      if (parsedNumber) {
        return {
          isValid: parsedNumber.isValid(),
          formattedNumber: parsedNumber.formatInternational(),
          countryCallingCode: parsedNumber.countryCallingCode,
          completeInternationalNumber: parsedNumber.formatInternational(), // Nouvelle propriété ajoutée
        };
      } else {
        return {
          isValid: false,
          formattedNumber: isTyping,
          countryCallingCode: isTyping,
          completeInternationalNumber: isTyping,
        };
      }
    } catch (error) {
      return {
        isValid: false,
        formattedNumber: null,
        countryCallingCode: null,
        completeInternationalNumber: null,
      };
    }
  };