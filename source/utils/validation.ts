import * as yup from "yup";

const phoneSchema = yup
  .string()
  .required("Le numéro de téléphone est requis")
  .matches(/^\+?[0-9\s]{8,}$/, "Format de téléphone invalide");

export const loginValidationSchema = yup.object().shape({
  phone: phoneSchema,
});

export const registerValidationSchema = yup.object().shape({
  firstName: yup
    .string()
    .required("Le prénom est requis")
    .min(2, "Le prénom doit contenir au moins 2 caractères"),
  lastName: yup
    .string()
    .required("Le nom est requis")
    .min(2, "Le nom doit contenir au moins 2 caractères"),
  phone: phoneSchema,
});

export type LoginFormData = yup.InferType<typeof loginValidationSchema>;
export type RegisterFormData = yup.InferType<typeof registerValidationSchema>;
