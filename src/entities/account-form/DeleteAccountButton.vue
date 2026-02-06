<script setup lang="ts">
import { useAccountsStore } from "../../model/store/accounts";
import type { IAccount, LocalAccountType } from "../../model/types/account";
import { DeleteIcon } from "../../shared/icons";

const props = defineProps<{
  account: IAccount;
  localAccounts: LocalAccountType;
}>();

const store = useAccountsStore();

const handleDeleteAccount = (accountId: string) => {
  store.deleteAccount(accountId);
  delete props.localAccounts[accountId];
};
</script>

<template>
  <button
    class="delete-button"
    @click="handleDeleteAccount(props.account.id)"
    title="Удалить учетную запись"
  >
    <span class="btn-text">Удалить запись</span>
    <DeleteIcon class="btn-icon" />
  </button>
</template>

<style scoped>
.delete-button {
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
}

.delete-button:hover {
  background-color: lightgray;
}

.btn-text {
  display: none;
}

@media (max-width: 768px) {
  .delete-button {
    border: 1px solid lightcoral;
    background-color: lightcoral;
    border-radius: 4px;
    width: max-content;
    height: auto;
    padding: 8px 12px;
    margin-left: auto;
  }
  .btn-text {
    display: block;
  }
  .btn-icon {
    display: none;
  }
}
</style>
