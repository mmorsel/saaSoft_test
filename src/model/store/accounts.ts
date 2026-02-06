import { defineStore } from "pinia";
import { ref } from "vue";
import { v4 as uuidv4 } from "uuid";
import type { IAccount } from "../types/account";
import { AccountTypes } from "../../shared/constants/account";

export const useAccountsStore = defineStore("accounts", () => {
  const accounts = ref<IAccount[]>([]);

  const loadFromStorage = () => {
    const saved = localStorage.getItem("accounts");
    if (saved) {
      try {
        accounts.value = JSON.parse(saved);
      } catch {
        accounts.value = [];
      }
    }
  };

  const saveToStorage = () => {
    localStorage.setItem("accounts", JSON.stringify(accounts.value));
  };

  const addAccount = (accountData: Partial<IAccount>) => {
    const newAccount: IAccount = {
      id: uuidv4(),
      label: accountData.label ?? "",
      type: accountData.type ?? AccountTypes.LOCAL.value,
      login: accountData.login ?? "",
      password: accountData.password ?? null,
    };
    accounts.value.push(newAccount);
    saveToStorage();
    return newAccount.id;
  };

  const updateAccount = (id: string, updates: Partial<IAccount>) => {
    const index = accounts.value.findIndex((account) => account.id === id);
    if (index !== -1) {
      accounts.value[index] = {
        ...accounts.value[index]!,
        ...updates,
      };
      saveToStorage();
    }
  };

  const deleteAccount = (id: string) => {
    const index = accounts.value.findIndex((account) => account.id === id);
    if (index !== -1) {
      accounts.value.splice(index, 1);
      saveToStorage();
    }
  };

  const validateAccount = (account: Partial<IAccount>) => {
    const errors: Record<string, string> = {};

    if (!account.login?.trim()) {
      errors.login = "Логин обязателен";
    } else if (account.login.length > 100) {
      errors.login = "Максимум 100 символов";
    }

    if (account.type === AccountTypes.LOCAL.value) {
      if (!account.password) {
        errors.password = "Пароль обязателен";
      } else if (account.password.length > 100) {
        errors.password = "Максимум 100 символов";
      }
    }

    if (account.label && account.label.length > 50) {
      errors.label = "Максимум 50 символов";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  };

  loadFromStorage();

  return {
    accounts,
    addAccount,
    updateAccount,
    deleteAccount,
    validateAccount,
  };
});
