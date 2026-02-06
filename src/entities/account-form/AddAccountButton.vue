<script setup lang="ts">
import { useAccountsStore } from "../../model/store/accounts";
import type { LocalAccountType } from "../../model/types/account";
import { initAccount } from "../../shared/constants/account";

const props = defineProps<{
  localAccounts: LocalAccountType;
}>();

const store = useAccountsStore();

const handleAddAccount = () => {
  const newAccountId = store.addAccount(initAccount);
  props.localAccounts[newAccountId] = initAccount;
};
</script>

<template>
  <button class="add-button" @click="handleAddAccount">+</button>
</template>

<style scoped>
.add-button {
  background-color: #ffffff;
  border: 1px solid grey;
  padding: 8px 12px;
  border-radius: 4px;
  transition: background-color 0.3s;
}
.add-button:hover {
  background-color: lightgray;
}
</style>
