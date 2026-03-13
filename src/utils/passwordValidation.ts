import * as Yup from 'yup';

export const PASSWORD_MIN_LENGTH = 8;

const PASSWORD_COMPLEXITY_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).*$/;

export const buildPasswordSchema = ({
  requiredMessage = 'Password is required',
  minLengthMessage = `Password must be at least ${PASSWORD_MIN_LENGTH} characters long`,
  complexityMessage = 'Password must contain at least one uppercase letter, one lowercase letter and one number',
}: {
  requiredMessage?: string;
  minLengthMessage?: string;
  complexityMessage?: string;
} = {}) =>
  Yup.string()
    .min(PASSWORD_MIN_LENGTH, minLengthMessage)
    .matches(PASSWORD_COMPLEXITY_REGEX, complexityMessage)
    .required(requiredMessage);

export const buildConfirmPasswordSchema = ({
  passwordField = 'password',
  requiredMessage = 'Please confirm your password',
  mismatchMessage = 'Passwords must match',
}: {
  passwordField?: string;
  requiredMessage?: string;
  mismatchMessage?: string;
} = {}) =>
  Yup.string().required(requiredMessage).oneOf([Yup.ref(passwordField)], mismatchMessage);

export const buildPasswordPairSchema = ({
  passwordField = 'password',
  confirmField = 'repeatPassword',
  passwordRequiredMessage,
  confirmRequiredMessage,
  mismatchMessage,
}: {
  passwordField?: string;
  confirmField?: string;
  passwordRequiredMessage?: string;
  confirmRequiredMessage?: string;
  mismatchMessage?: string;
} = {}) =>
  Yup.object().shape({
    [passwordField]: buildPasswordSchema({
      requiredMessage: passwordRequiredMessage,
    }),
    [confirmField]: buildConfirmPasswordSchema({
      passwordField,
      requiredMessage: confirmRequiredMessage,
      mismatchMessage,
    }),
  });

export const validateSchemaErrors = <T extends string>(
  schema: Yup.ObjectSchema<any>,
  values: Record<string, unknown>
): Partial<Record<T, string>> => {
  try {
    schema.validateSync(values, {
      abortEarly: false,
    });
    return {};
  } catch (error) {
    if (!(error instanceof Yup.ValidationError)) {
      return {};
    }

    const nextErrors: Partial<Record<T, string>> = {};
    const validationErrors = error.inner.length ? error.inner : [error];

    for (const validationError of validationErrors) {
      if (
        !validationError.path ||
        !validationError.message ||
        nextErrors[validationError.path as T]
      ) {
        continue;
      }

      nextErrors[validationError.path as T] = validationError.message;
    }

    return nextErrors;
  }
};
