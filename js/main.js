(function () {
  const EMAIL_ADDRESS = 'aleksey.filonenko15@yandex.ru';

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2600);
  }

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return fallbackCopy(text);
      }
    }
    return fallbackCopy(text);
  }

  // Print PDF button
  const printBtn = document.getElementById('print-resume');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  // One-click copy buttons for contacts
  const copyButtons = document.querySelectorAll('.copy-btn');
  copyButtons.forEach(function (button) {
    let resetTimer = null;
    button.addEventListener('click', async function () {
      const value = button.getAttribute('data-copy') || '';
      const label = button.getAttribute('data-label') || 'Контакт';
      if (!value) return;

      const copied = await copyToClipboard(value);
      if (copied) {
        button.classList.add('is-copied');
        button.setAttribute('aria-label', label + ' скопирован');
        showToast('Скопировано: ' + value);
        if (resetTimer) {
          window.clearTimeout(resetTimer);
        }
        resetTimer = window.setTimeout(function () {
          button.classList.remove('is-copied');
          button.setAttribute('aria-label', 'Скопировать ' + label.toLowerCase());
        }, 1800);
      } else {
        showToast('Не удалось скопировать автоматически. Выделите контакт вручную.');
      }
    });
  });

  // Project filter controls
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectItems = Array.from(document.querySelectorAll('.my-projects-item'));
  const projectsCountEl = document.getElementById('projects-count');
  const projectsEmptyEl = document.getElementById('projects-empty');
  const resetFilterBtn = document.getElementById('reset-filter');
  const totalProjects = projectItems.length;

  function applyFilter(selectedFilter) {
    let visibleCount = 0;

    projectItems.forEach(function (item) {
      const rawCategories = (item.getAttribute('data-category') || '').trim();
      const categories = rawCategories ? rawCategories.split(/\s+/) : [];
      const matches = selectedFilter === 'all' || categories.includes(selectedFilter);
      item.hidden = !matches;
      if (matches) {
        visibleCount += 1;
      }
    });

    filterButtons.forEach(function (btn) {
      const isActive = btn.getAttribute('data-filter') === selectedFilter;
      btn.setAttribute('aria-pressed', String(isActive));
      btn.classList.toggle('is-active', isActive);
    });

    if (projectsCountEl) {
      projectsCountEl.textContent = 'Показано: ' + visibleCount + ' из ' + totalProjects;
    }

    if (projectsEmptyEl) {
      projectsEmptyEl.hidden = visibleCount > 0;
    }
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const filter = btn.getAttribute('data-filter') || 'all';
      applyFilter(filter);
    });
  });

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', function () {
      applyFilter('all');
      const allBtn = document.querySelector('.filter-btn[data-filter="all"]');
      if (allBtn) {
        allBtn.focus();
      }
    });
  }

  // Contact dialog modal
  const contactDialog = document.getElementById('contact-dialog');
  const openContactBtn = document.getElementById('open-contact');
  const closeContactBtn = document.getElementById('close-contact');
  const contactForm = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const replyInput = document.getElementById('contact-reply');
  const messageInput = document.getElementById('contact-message');
  const copyTelegramBtn = document.getElementById('copy-telegram-message');

  function openDialog() {
    if (!contactDialog) return;
    if (typeof contactDialog.showModal === 'function') {
      contactDialog.showModal();
    } else {
      contactDialog.setAttribute('open', '');
    }
    if (nameInput) {
      nameInput.focus();
    }
  }

  function closeDialog() {
    if (!contactDialog) return;
    if (typeof contactDialog.close === 'function') {
      contactDialog.close();
    } else {
      contactDialog.removeAttribute('open');
    }
    if (openContactBtn) {
      openContactBtn.focus();
    }
  }

  if (openContactBtn) {
    openContactBtn.addEventListener('click', openDialog);
  }

  if (closeContactBtn) {
    closeContactBtn.addEventListener('click', closeDialog);
  }

  if (contactDialog) {
    contactDialog.addEventListener('click', function (event) {
      if (event.target === contactDialog) {
        closeDialog();
      }
    });
  }

  function setFieldError(inputEl, errorMessage) {
    if (!inputEl) return;
    const errorEl = document.querySelector('[data-error-for="' + inputEl.id + '"]');
    if (errorMessage) {
      inputEl.setAttribute('aria-invalid', 'true');
      if (errorEl) {
        errorEl.textContent = errorMessage;
        errorEl.hidden = false;
      }
    } else {
      inputEl.removeAttribute('aria-invalid');
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.hidden = true;
      }
    }
  }

  function validateContactForm() {
    const name = nameInput ? nameInput.value.trim() : '';
    const reply = replyInput ? replyInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';
    let firstInvalid = null;

    if (!name) {
      setFieldError(nameInput, 'Укажите ваше имя.');
      firstInvalid = firstInvalid || nameInput;
    } else {
      setFieldError(nameInput, '');
    }

    setFieldError(replyInput, '');

    if (!message) {
      setFieldError(messageInput, 'Коротко опишите задачу или вакансию.');
      firstInvalid = firstInvalid || messageInput;
    } else if (message.length < 5) {
      setFieldError(messageInput, 'Добавьте чуть больше деталей (от 5 символов).');
      firstInvalid = firstInvalid || messageInput;
    } else {
      setFieldError(messageInput, '');
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }

    return { name: name, reply: reply, message: message };
  }

  function formatInquiryText(data) {
    const lines = [
      'Здравствуйте, Алексей!',
      '',
      data.message,
      '',
      '— ' + data.name,
    ];
    if (data.reply) {
      lines.push('Контакт для ответа: ' + data.reply);
    }
    return lines.join('\n');
  }

  [nameInput, replyInput, messageInput].forEach(function (inputEl) {
    if (!inputEl) return;
    inputEl.addEventListener('input', function () {
      if (inputEl.getAttribute('aria-invalid') === 'true') {
        setFieldError(inputEl, '');
      }
    });
  });

  if (contactForm) {
    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const data = validateContactForm();
      if (!data) return;

      const subject = 'Отклик по резюме — ' + data.name;
      const body = formatInquiryText(data);
      const mailtoHref =
        'mailto:' +
        EMAIL_ADDRESS +
        '?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(body);

      const link = document.createElement('a');
      link.href = mailtoHref;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showToast('Открываем почтовый клиент с готовым черновиком');
    });
  }

  if (copyTelegramBtn) {
    copyTelegramBtn.addEventListener('click', async function () {
      const data = validateContactForm();
      if (!data) return;

      const formatted = formatInquiryText(data);
      const copied = await copyToClipboard(formatted);
      if (copied) {
        showToast('Текст скопирован — вставьте его в диалог Telegram');
      } else {
        showToast('Не удалось скопировать текст. Выделите сообщение вручную.');
      }
    });
  }
})();
