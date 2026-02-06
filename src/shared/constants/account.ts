import type { IAccountFormData } from "../../model/types/account";

export const AccountTypes = {
  LOCAL: { value: "LOCAL", label: "Локальная" },
  LDAP: { value: "LDAP", label: "LDAP" },
} as const;

export const initAccount: IAccountFormData = {
  label: "",
  type: AccountTypes.LOCAL.value,
  login: "",
  password: "",
};
