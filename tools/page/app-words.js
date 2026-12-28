/**
 * What the screen says in an app for Android: there the web view is updated, not a browser.
 * Read by plugin.mjs with `app: true`. `__NAME__` is the game's name.
 */
const webview = (title, text) => ({ title, text });

export const APP_WORDS = {
  nl: webview('De app heeft een update nodig', 'Pip’s __NAME__ kan niet starten. Werk in de Play Store Android System WebView bij en open het spel opnieuw.'),
  fr: webview('L’application a besoin d’une mise à jour', 'Pip’s __NAME__ ne peut pas démarrer. Mettez à jour Android System WebView dans le Play Store, puis rouvrez le jeu.'),
  de: webview('Die App braucht ein Update', 'Pip’s __NAME__ kann nicht starten. Aktualisiere Android System WebView im Play Store und öffne das Spiel noch einmal.'),
  en: webview('The app needs an update', 'Pip’s __NAME__ cannot start. Update Android System WebView in the Play Store and open the game again.'),
  es: webview('La aplicación necesita una actualización', 'Pip’s __NAME__ no puede arrancar. Actualiza Android System WebView en Play Store y abre el juego otra vez.'),
  pt: webview('O aplicativo precisa de atualização', 'Pip’s __NAME__ não consegue iniciar. Atualize o Android System WebView na Play Store e abra o jogo de novo.'),
  it: webview('L’app va aggiornata', 'Pip’s __NAME__ non può partire. Aggiorna Android System WebView nel Play Store e riapri il gioco.'),
  pl: webview('Aplikacja wymaga aktualizacji', 'Pip’s __NAME__ nie może się uruchomić. Zaktualizuj Android System WebView w Sklepie Play i otwórz grę ponownie.'),
  tr: webview('Uygulamanın güncellenmesi gerekiyor', 'Pip’s __NAME__ açılamıyor. Play Store’dan Android System WebView’i güncelle ve oyunu yeniden aç.'),
  id: webview('Aplikasi perlu diperbarui', 'Pip’s __NAME__ tidak bisa dijalankan. Perbarui Android System WebView di Play Store, lalu buka lagi game-nya.'),
  ru: webview('Нужно обновить приложение', 'Pip’s __NAME__ не запускается. Обновите Android System WebView в Play Store и снова откройте игру.'),
  ar: webview('التطبيق يحتاج إلى تحديث', 'تعذّر تشغيل Pip’s __NAME__. حدّث Android System WebView من متجر Play ثم افتح اللعبة من جديد.'),
  hi: webview('ऐप को अपडेट चाहिए', 'Pip’s __NAME__ शुरू नहीं हो सकता। Play Store से Android System WebView अपडेट करें और खेल फिर खोलें।'),
  zh: webview('应用需要更新', 'Pip’s __NAME__ 无法启动。请在 Play 商店更新 Android System WebView，然后重新打开游戏。'),
  ja: webview('アプリの こうしんが 必要です', 'Pip’s __NAME__ を起動できません。Play ストアで Android System WebView を更新してから、もう一度ゲームを開いてください。'),
  ko: webview('앱을 업데이트해야 해요', 'Pip’s __NAME__를 시작할 수 없습니다. Play 스토어에서 Android System WebView를 업데이트한 뒤 게임을 다시 열어 주세요.'),
};
