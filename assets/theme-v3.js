try {
  const preference = localStorage.getItem('lilashift-theme');
  if (preference === 'light' || preference === 'dark') document.documentElement.dataset.theme = preference;
} catch {}
