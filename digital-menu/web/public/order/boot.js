// Kept out of index.html so the website can forbid inline scripts.
// Dark loading screen when the app will open dark: the choice saved in
// Profile → Appearance (light unless changed there, like the website).
(function () {
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem('flutter.afripot.theme_mode.v1')); } catch (e) {}
  var dark = saved === 'dark' || (saved === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  if (dark) document.documentElement.classList.add('dark');
})();

window.addEventListener('flutter-first-frame', function () {
  var boot = document.getElementById('boot');
  if (!boot) return;
  boot.classList.add('done');
  setTimeout(function () { boot.remove(); }, 300);
});
