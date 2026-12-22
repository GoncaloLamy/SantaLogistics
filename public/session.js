document.querySelectorAll('[data-logout]').forEach((button) => {
  button.addEventListener('click', () => {
    sessionStorage.removeItem('santaRole');
    sessionStorage.removeItem('santaPin');
    window.location.assign('/');
  });
});
