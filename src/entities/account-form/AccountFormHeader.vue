<script setup lang="ts">
import type { LocalAccountType } from "../../model/types/account";
import AddAccountButton from "./AddAccountButton.vue";

const props = defineProps<{
  localAccounts: LocalAccountType;
}>();
</script>

<template>
  <div class="form-header">
    <h1>Учетные записи</h1>
    <AddAccountButton :localAccounts="props.localAccounts" />
  </div>
</template>
