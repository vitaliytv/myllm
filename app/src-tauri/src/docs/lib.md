---
type: Rust Module
title: lib.rs
resource: app/src-tauri/src/lib.rs
docgen:
  crc: 21f4a9b2
  model: openai-codex/gpt-5.6-terra
  tier: cloud-avg
  score: 100
  issues: judge-refine:kept-original,judge:inaccurate:0.98
  judgeModel: openai-codex/gpt-5.6-luna
---

## Огляд

Tauri shell запускає застосунок myllm і спрямовує запити інтерфейсу до command handlers. `is_dev_build` визначає режим development-збірки, а `run` ініціалізує та запускає desktop-застосунок.

## Поведінка

- `run` запускає Tauri shell, підключає можливості застосунку та маршрутизує запити інтерфейсу до обробників.
- `is_dev_build` повертає інтерфейсу ознаку debug-збірки, щоб поведінка клієнта відповідала режиму запуску.
- На desktop-збірках `run` додає збереження стану вікна й механізм оновлень, а після запуску показує версію застосунку в заголовку головного вікна.
- Власних операцій запису у файл чи базу даних немає; поведінка підключених модулів не аналізувалась.

## Публічний API

- run — Starts the application and registers its Tauri plugins and commands.

## Гарантії поведінки

- Власних операцій запису (ФС/БД) у файлі немає; виклики імпортованих модулів можуть писати.
