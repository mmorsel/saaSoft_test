<script setup lang="ts">
import { ref, reactive, onMounted, watch } from "vue";
import { useAccountsStore } from "../../model/store/accounts";
import type {
  IAccountFormData,
  AccountType,
  LocalAccountType,
} from "../../model/types/account";
import { AccountTypes, initAccount } from "../../shared/constants/account";
import DeleteAccountButton from "./DeleteAccountButton.vue";
import MetaInformation from "./MetaInformation.vue";
import AccountFormHeader from "./AccountFormHeader.vue";
import { CrossEyeIcon, EyeIcon } from "../../shared/icons";

const store = useAccountsStore();

interface ValidationErrors {
  [accountId: string]: Record<string, string>;
}

const localAccounts = reactive<LocalAccountType>({});
const errors = ref<ValidationErrors>({});

const initializeLocalAccounts = () => {
  store.accounts.forEach((account) => {
    localAccounts[account.id] = {
      label: account.label,
      type: account.type,
      login: account.login,
      password: account.password ?? "",
    };
  });
};

const updateLocalAccount = (
  accountId: string,
  field: keyof IAccountFormData,
  event: Event,
) => {
  if (!localAccounts[accountId]) {
    localAccounts[accountId] = initAccount;
  }
  const target = event.target as HTMLInputElement;
  const value = target.value as AccountType;
  if (field === "type") {
    localAccounts[accountId][field] = value;
    if (value === AccountTypes.LDAP.value) {
      localAccounts[accountId].password = "";
    }
  } else {
    localAccounts[accountId][field] = value;
  }
};

const handleTypeChange = (accountId: string, event: Event) => {
  updateLocalAccount(accountId, "type", event);
  validateAndSave(accountId);
};

const validateAndSave = (accountId: string) => {
  const accountData = localAccounts[accountId];
  if (!accountData) return;

  const accountToValidate = {
    ...accountData,
    password:
      accountData.type === AccountTypes.LOCAL.value
        ? accountData.password
        : null,
  };

  const validation = store.validateAccount(accountToValidate);

  if (validation.isValid) {
    const passwordToSave =
      accountData.type === AccountTypes.LOCAL.value
        ? accountData.password
        : null;

    store.updateAccount(accountId, {
      label: accountData.label,
      type: accountData.type,
      login: accountData.login,
      password: passwordToSave,
    });

    delete errors.value[accountId];
  } else {
    errors.value[accountId] = validation.errors;
  }
};

const handleBlur = (accountId: string) => {
  validateAndSave(accountId);
};

const isViewPassword = ref(false);

const togglePasswordVisible = () => {
  isViewPassword.value = !isViewPassword.value;
};

watch(
  () => store.accounts,
  () => {
    store.accounts.forEach((account) => {
      if (!localAccounts[account.id]) {
        localAccounts[account.id] = {
          label: account.label,
          type: account.type,
          login: account.login,
          password: account.password ?? "",
        };
      }
    });
  },
  { deep: true },
);

onMounted(() => {
  initializeLocalAccounts();
});
</script>

<template>
  <div class="account-form">
    <AccountFormHeader :localAccounts="localAccounts" />
    <MetaInformation />
    <div class="account-fields account-labels">
      <span>Метки</span>
      <span>Тип записи</span>
      <div class="account-labels-last">
        <span>Логин</span>
        <span>Пароль</span>
      </div>
    </div>

    <div
      v-for="(account, index) in store.accounts"
      :key="account.id"
      class="account-fields"
      :class="{ delimiter: index !== store.accounts.length - 1 }"
    >
      <div class="form-field">
        <label class="input-label">Метки:</label>
        <textarea
          rows="1"
          :value="localAccounts[account.id]?.label ?? ''"
          placeholder="Значение"
          @blur="handleBlur(account.id)"
          @input="updateLocalAccount(account.id, 'label', $event)"
          class="label-fields"
          :class="{ error: errors[account.id]?.label }"
        />
        <div v-if="errors[account.id]?.label" class="error-message">
          {{ errors[account.id]?.label }}
        </div>
      </div>
      <div class="form-field">
        <label class="input-label">Тип записи:</label>
        <select
          :value="localAccounts[account.id]?.type ?? AccountTypes.LOCAL"
          @change="handleTypeChange(account.id, $event)"
          :class="{ error: errors[account.id]?.type }"
        >
          <option
            v-for="option in Object.keys(AccountTypes)"
            :value="option"
            :key="option"
          >
            {{ AccountTypes[option as AccountType].label }}
          </option>
        </select>
        <div v-if="errors[account.id]?.type" class="error-message">
          {{ errors[account.id]?.type }}
        </div>
      </div>
      <div class="login-password-block">
        <div class="form-field">
          <label class="input-label">Логин:</label>
          <input
            :value="localAccounts[account.id]?.login ?? ''"
            type="text"
            placeholder="Значение"
            @blur="handleBlur(account.id)"
            @input="updateLocalAccount(account.id, 'login', $event)"
            :class="{ error: errors[account.id]?.login }"
          />
          <div v-if="errors[account.id]?.login" class="error-message">
            {{ errors[account.id]?.login }}
          </div>
        </div>
        <div
          class="form-field"
          v-if="localAccounts[account.id]?.type === 'LOCAL'"
        >
          <label class="input-label">Пароль:</label>
          <div
            class="password-field"
            :class="{ error: errors[account.id]?.password }"
          >
            <input
              :value="localAccounts[account.id]?.password ?? ''"
              :type="isViewPassword ? 'text' : 'password'"
              placeholder="Значение"
              @blur="handleBlur(account.id)"
              @input="updateLocalAccount(account.id, 'password', $event)"
            />
            <button @click="togglePasswordVisible">
              <EyeIcon v-if="isViewPassword" />
              <CrossEyeIcon v-if="!isViewPassword" />
            </button>
          </div>
          <div v-if="errors[account.id]?.password" class="error-message">
            {{ errors[account.id]?.password }}
          </div>
        </div>
      </div>
      <DeleteAccountButton :account="account" :localAccounts="localAccounts" />
    </div>
  </div>
</template>

<style scoped>
h1 {
  color: #333;
  margin: 0;
}

.account-form {
  max-width: 1600px;
  margin: 0 auto;
  padding: 20px;
}

.form-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  gap: 12px;
}

.account-fields {
  display: grid;
  grid-template-columns: 25% 15% auto 40px;
  grid-column-gap: 12px;
  margin-top: 12px;
}

.account-labels {
  margin-bottom: 16px;
}

.account-labels-last {
  display: flex;
  gap: 12px;
}
.account-labels-last > span {
  flex: 1;
}

.login-password-block {
  display: flex;
  gap: 12px;
}

.form-field {
  width: 100%;
  display: flex;
  flex-direction: column;
}

.input-label {
  display: none;
}

.label-fields {
  height: auto;
  resize: none;
}

.error-message {
  color: #f44336;
  font-size: 12px;
}

.password-field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 6px 10px;
  background: #ffffff;
}

.password-field input {
  background: inherit;
  padding: 0;
  border: none;
}

.password-field button {
  border: none;
  background: none;
  padding: 0;
}

.password-field svg {
  width: 18px;
  color: lightgray;
}

@media (max-width: 768px) {
  .account-fields {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .account-labels {
    display: none;
  }

  .input-label {
    display: block;
  }
  .delimiter {
    padding-block: 12px;
    border-bottom: 1px solid lightgray;
  }
}
</style>
