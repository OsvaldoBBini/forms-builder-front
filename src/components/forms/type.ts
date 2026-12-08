export type FormValues = {
  answers: Record<
    string,
    string | string[] | { signature: string; consent: boolean }
  >;
};
