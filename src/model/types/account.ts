import type { AccountTypes } from "../../shared/constants/account";

export type AccountType = keyof typeof AccountTypes;

export interface IAccount {
  id: string;
  label: string;
  type: AccountType;
  login: string;
  password: string | null;
}

export interface IParsedLabel {
  text: string;
}

export interface IAccountFormData {
  label: string;
  type: AccountType;
  login: string;
  password: string;
}

export type LocalAccountType = Record<string, IAccountFormData>;
