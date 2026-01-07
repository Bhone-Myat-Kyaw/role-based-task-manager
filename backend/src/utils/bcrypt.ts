import bcrypt from "bcrypt";

export const hashPassword = async (password: string, saltRound?: number) => {
  const hashedPassword = await bcrypt.hash(password, saltRound || 10);

  return hashedPassword;
};

export const comparePasswordValue = async (
  password: string,
  hashedPassword: string
): Promise<boolean> => {
  const valid = await bcrypt
    .compare(password, hashedPassword)
    .catch(() => false);
  return valid;
};
