<script setup lang="ts">
import { InfoIcon } from "../../shared/icons";
</script>

<template>
  <div class="label-hint">
    <InfoIcon />
    <small>
      Для указания нескольких меток для одной пары логин/пароль используйте
      разделитель ; (точка с запятой)
    </small>
  </div>
</template>

<style scoped>
svg {
  flex-shrink: 0;
}
.label-hint {
  display: flex;
  gap: 12px;
  background-color: lightblue;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 20px;
  color: #666;
}
</style>
