<template>
  <div class="account-form">
    <div class="form-header">
      <h2>Учетные записи</h2>
      <button class="add-button" @click="handleAddAccount">
        + Добавить учетную запись
      </button>
    </div>

    <div class="label-hint">
      <small>
        Подсказка: Метка вводится текстом, разделяйте несколько меток знаком ";"
      </small>
    </div>

    <div class="account-list">
      <div
        v-for="(account, index) in store.accounts"
        :key="account.id"
        class="account-item"
        :class="{ 'has-errors': errors[account.id] }"
      >
        <div class="account-header">
          <h3>Учетная запись #{{ index + 1 }}</h3>
          <button
            class="delete-button"
            @click="store.deleteAccount(account.id)"
            title="Удалить учетную запись"
          >
            ×
          </button>
        </div>

        <div class="account-fields">
          <!-- Метка -->
          <div class="form-field">
            <label>Метка (макс. 50 символов):</label>
            <input
              :value="account.label"
              type="text"
              placeholder="Введите метки через ;"
              @blur="handleFieldUpdate(account.id, 'label', $event)"
              :class="{ error: errors[account.id]?.label }"
            />
            <div v-if="errors[account.id]?.label" class="error-message">
              {{ errors[account.id].label }}
            </div>
          </div>

          <!-- Тип записи -->
          <div class="form-field">
            <label>Тип записи:</label>
            <select
              :value="account.type"
              @change="handleTypeChange(account.id, $event)"
              :class="{ error: errors[account.id]?.type }"
            >
              <option value="LDAP">LDAP</option>
              <option value="LOCAL">Локальная</option>
            </select>
            <div v-if="errors[account.id]?.type" class="error-message">
              {{ errors[account.id].type }}
            </div>
          </div>

          <!-- Логин -->
          <div class="form-field">
            <label>Логин *:</label>
            <input
              :value="account.login"
              type="text"
              placeholder="Введите логин"
              @blur="handleFieldUpdate(account.id, 'login', $event)"
              :class="{ error: errors[account.id]?.login }"
            />
            <div v-if="errors[account.id]?.login" class="error-message">
              {{ errors[account.id].login }}
            </div>
          </div>

          <!-- Пароль (только для Локальной) -->
          <div class="form-field" v-if="account.type === 'LOCAL'">
            <label>Пароль *:</label>
            <input
              :value="account.password || ''"
              type="password"
              placeholder="Введите пароль"
              @blur="handleFieldUpdate(account.id, 'password', $event)"
              :class="{ error: errors[account.id]?.password }"
            />
            <div v-if="errors[account.id]?.password" class="error-message">
              {{ errors[account.id].password }}
            </div>
          </div>

          <!-- Превью меток -->
          <div v-if="account.label" class="labels-preview">
            <strong>Метки (массив):</strong>
            <div class="tags">
              <span
                v-for="(parsedLabel, labelIndex) in parseLabels(account.label)"
                :key="labelIndex"
                class="tag"
              >
                {{ parsedLabel.text }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useAccountsStore } from "../../model/store/accounts";

const store = useAccountsStore();
const errors = ref<Record<string, any>>({});

// Парсинг меток
const parseLabels = (labelString: string): any => {
  if (!labelString.trim()) {
    return [];
  }
  return labelString
    .split(";")
    .map((label) => label.trim())
    .filter((label) => label.length > 0)
    .map((label) => ({ text: label }));
};

// Добавление новой учетной записи
const handleAddAccount = () => {
  store.addAccount({
    label: "",
    type: "LOCAL",
    login: "",
    password: "",
  });
};

// Обновление поля
const handleFieldUpdate = (accountId: string, field: string, event: Event) => {
  const target = event.target as HTMLInputElement;
  const value = target.value;

  // Получаем текущий аккаунт
  const account = store.getAccountById(accountId);
  if (!account) return;

  // Создаем обновленный объект
  const updatedAccount = { ...account };

  // Обновляем нужное поле
  if (field === "password") {
    updatedAccount.password = value;
  } else {
    (updatedAccount as any)[field] = value;
  }

  // Валидируем и сохраняем
  const validation = store.validateAccount(updatedAccount);

  if (validation.isValid) {
    store.updateAccount(accountId, updatedAccount);
    // Очищаем ошибки для этого аккаунта
    if (errors.value[accountId]) {
      delete errors.value[accountId][field];
      if (Object.keys(errors.value[accountId]).length === 0) {
        delete errors.value[accountId];
      }
    }
  } else {
    // Сохраняем ошибки
    if (!errors.value[accountId]) {
      errors.value[accountId] = {};
    }
    errors.value[accountId][field] = validation.errors[field];
  }
};

// Обработчик изменения типа
const handleTypeChange = (accountId: string, event: Event) => {
  const target = event.target as HTMLSelectElement;
  const value = target.value as "LDAP" | "LOCAL";

  const account = store.getAccountById(accountId);
  if (!account) return;

  // Обновляем тип
  const updatedAccount = { ...account, type: value };

  // Если меняем на LDAP, очищаем пароль
  if (value === "LDAP") {
    updatedAccount.password = null;
  }

  // Валидируем и сохраняем
  const validation = store.validateAccount(updatedAccount);

  if (validation.isValid) {
    store.updateAccount(accountId, updatedAccount);
    // Очищаем ошибки
    delete errors.value[accountId];
  } else {
    // Сохраняем ошибки
    errors.value[accountId] = validation.errors;
  }
};
</script>

<style scoped>
/* Стили остаются такими же */
.account-form {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

h2 {
  color: #333;
  margin: 0;
}

.add-button {
  background-color: #4caf50;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.add-button:hover {
  background-color: #45a049;
}

.label-hint {
  background-color: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 20px;
  color: #666;
}

.account-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.account-item {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 20px;
  background-color: white;
  transition: all 0.3s;
}

.account-item.has-errors {
  border-color: #f44336;
}

.account-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #eee;
}

.account-header h3 {
  margin: 0;
  color: #555;
}

.delete-button {
  background-color: #f44336;
  color: white;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
}

.delete-button:hover {
  background-color: #d32f2f;
}

.account-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.form-field label {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.form-field input,
.form-field select {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-field input:focus,
.form-field select:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.1);
}

.form-field input.error,
.form-field select.error {
  border-color: #f44336;
}

.error-message {
  color: #f44336;
  font-size: 12px;
  margin-top: 3px;
}

.labels-preview {
  grid-column: span 2;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed #ddd;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.tag {
  background-color: #e3f2fd;
  color: #1976d2;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
}

@media (max-width: 768px) {
  .account-fields {
    grid-template-columns: 1fr;
  }

  .form-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
}
</style>
