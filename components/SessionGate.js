import React from 'react';
import { Dialog } from './ui';
import { useApp } from '../store/appState';

export default function SessionGate() {
  const app = useApp();
  if (!app || !app.kicked) return null;
  return (
    <Dialog
      visible
      onClose={app.dismissKicked}
      tone="danger"
      icon="lock-closed-outline"
      title="Вход выполнен на другом устройстве"
      text="Один аккаунт работает только на одном устройстве. Эта сессия закрыта. Войдите снова, чтобы продолжить здесь."
      confirmTitle="Ко входу"
      onConfirm={app.dismissKicked}
    />
  );
}
