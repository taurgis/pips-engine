# The Pip games as an app for Android and iPhone

Written 2026-12-26. Question: how do the finished web games end up in an app, what must the engine allow for, and what does the owner have to do?
Store rules were read that day, some through a tool that summarises pages. Follow the links before relying on exact words. Not legal advice.

## In short

- **An app for each game.** The owner chose this on 2026-12-26; the advice was one app with all games. The web versions stay as they are.
- **The games stay web builds.** The app carries the built files inside it and shows them in the WebView of the device. Nothing is rebuilt in Unity or as native code.
- **A thin shell of our own, or Capacitor 8.** Not Capacitor 9: it needs iOS 16, and an iPad Air 2 stops at iPadOS 15.
- **Android first.** It costs less, can be tried on a phone without a store, and the shell is the same idea.
- **Sentry and the support link are not in the app**, also not hidden.

## One app or an app for each game

**Decided on 2026-12-26: an app for each game.** The comparison below is kept as it was before the choice.

| | One app | One app for each game |
| --- | --- | --- |
| Reviews, listings, screenshots in 16 languages | once | six times or more, and again for every update |
| Google's closed test (12 people, 14 days) | once | probably for every app; Google's page [does not settle it](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) |
| Apple's rule on spam ([4.3](https://developer.apple.com/app-store/review/guidelines/)) | no question | six apps that share Pip, screens and settings invite it, though the puzzles differ |
| Apple's rule on repackaged websites (4.2) | stronger: more to do, a start screen of its own | weaker for each |
| Size | about 12 MB of games, before the shell | 2 to 3 MB each |
| Settings for parents, play time, language | could be shared later | set in every game |
| Found by someone who searches "match 3" | harder: one name, one icon | easier |
| Name | needs a name for the series. "Pip's Games" is not advised | names exist |
| A bug in one game | an update of the whole app | an update of that game |

The advice was one app, as the least work. What the choice for an app each means:

- **One shell, many apps.** The shell is written once and shared. A game adds only its name, app number (such as `...starfish`), icon, colours and store texts. Never six copies of a shell.
- **Out one at a time.** The first game goes through both stores alone. What the review says is settled in the shell before the next one follows. This also answers Apple's rule 4.3 best:
  each app shows another puzzle, with its own name, icon, pictures and text. Do not send in six look-alike apps in one week.
- **Google's 12 testers:** count on 14 days for every game, until the first account shows otherwise. The same people may test all of them.
- **Yearly work times the number of apps:** Google's new Android version every August, Apple's new SDK every spring. So a workflow has to build and send in all of them, not a person.
- **No name for the series is needed**, and no shared start screen. Each game's name needs a new look at the trademark registers before its release.
- **Saves:** each app has storage of its own. As on the web, progress, play time and language are not shared between the games.

## Ways to make it

| Way | Verdict |
| --- | --- |
| **Own shell**: about 100 lines of Swift and 100 of Java that serve files from the app to a WebView | Works in the trial below, on both systems. No outside code to keep up with or to declare. We maintain it ourselves |
| **Capacitor 8** | Does the same, with plugins. iOS 15 and Android 7. [Maintained until 30 May 2027](https://capacitorjs.com/docs/main/reference/support-policy) |
| **Capacitor 9** | [iOS 16 and up](https://capacitorjs.com/docs/main/reference/support-policy), so no iPad Air 2 |
| **Trusted Web Activity** (Android shows the website itself) | Would keep saves made in Chrome. But Google's Families rules say an app [must not merely provide a webview of a website](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en), it needs a file at the root of the domain, and there is no iPhone version |
| **Website in a WebView** | Fails the same rule, and Apple's 4.2 |
| **Rebuild native or in an engine such as Unity** | All games again, for nothing a child would notice |

Apple's rules on mini games (4.7) are about games that are **not** in the app itself. Ours are in it, so keep it that way: never download a game or new code after installing (2.5.2).

## What changes for the games

| Part | Web | App |
| --- | --- | --- |
| Offline | service worker | the files are in the app; no worker |
| Install steps | grown-ups corner | gone |
| Updates | new worker, applied between levels | the store |
| Crash reports | Sentry, after an adult's yes | gone. Apple: Kids apps [may not send device information to third parties](https://developer.apple.com/app-store/review/guidelines/) |
| Support link | grown-ups corner of Pocket Forts | gone |
| Links out of the app | few | none, or behind the parental gate |
| Reading aloud | `speechSynthesis` | iPhone: the same. Android's WebView does not offer it: the shell must speak |
| Saves | `localStorage` | `localStorage` with a native copy |
| Vibration | Android | Android, with the permission `VIBRATE` |
| Silent switch | Web Audio is silent with it | the same, and right for a child's game |

**Saves in the app.** A device that runs low on space [may clear what a WebView stored](https://capacitorjs.com/docs/guides/storage). So the shell keeps every write in native storage as well and
puts it back before a game starts. The games themselves stay synchronous. This is in the trial.

**Saves from the web to the app.** A browser and an app cannot see each other's storage, on both systems. What exists works: copy the backup text in the grown-ups corner, paste it in the app.
Easier, and worth building once: a button "Take my progress to the app" on the web that opens the app with the save in the address. It needs a small file on the domain, or an address of our own such as `pip-app://`.

## Old devices

- **iPad Air 2 (iPadOS 15):** Xcode 27 [still builds for iOS 15](https://developer.apple.com/xcode/system-requirements/), but can only debug on iOS 17 and later, and has no iOS 15 simulator. So this iPad can only be tested by hand, through TestFlight.
- **Speed:** a WKWebView draws with the same WebKit and the same fast JavaScript as Safari. Expect the speed of the website, not better. Not measured on a real device.
- **Memory:** open one game at a time, each as its own page. Leaving the page gives its memory and WebGL back. When iOS stops a page for lack of memory, the shell loads it again; the half-played level is kept.
- **Android:** the WebView is updated by the Play Store. Chrome [stopped at version 138 on Android 8 and 9](https://9to5google.com/2025/06/26/google-chrome-android-versions-no-longer-supported-2025/), which is new enough for the games. Android 8 is a sensible lowest version.
- An Android device whose WebView was never updated can be too old. The games already show a page for that.

## Rules of the stores, for children

**Apple.** Read on 2026-12-26 in the [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) and [Design safe and age-appropriate experiences](https://developer.apple.com/kids/).
- Kids category, age band 6 to 8. Only apps in it may say "for kids" in name, text or pictures (2.3.8).
- No links out, purchases or other distractions outside a parental gate. The sum in the grown-ups corner is one.
- No third-party analytics or advertising, no personal or device data to others. A privacy policy in the store and in the app.
- Once in this category, later versions must keep to it.
- Built with Xcode 26 or later now; [from April 2027 with the iOS 27 SDK](https://renameproof.com/blog/xcode-27-ios-27-sdk-requirement), and by then [iOS 15 is the lowest target allowed](https://www.macobserver.com/news/app-store-ios-13-minimum-target/) (both second-hand, not yet on Apple's page of requirements when read).

**Google.** [Families policies](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en).
- Declare the target ages. An app only for children may not send the advertising ID or other device numbers, may not ask for location, and may only hold SDKs that are approved for children. Ours holds none.
- More than a webview of a website.
- Privacy policy and the Data safety form, also when nothing is collected.
- New apps [must target Android 16 (API 36)](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en). This moves up every August, so the app needs an update at least once a year.
- A new personal account needs [12 testers for 14 days in a row](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) before the app may go public.

**European Union.** Both stores ask whether the developer is a trader. Apple: a hobbyist with no intention of commercialising [may not be one](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-compliance-information). A trader's address, phone and e-mail are shown. The owner has to answer this.

**United States.** Laws in [Texas, and from 2027 California, Alabama, Utah and Louisiana](https://securityboulevard.com/2026/12/app-store-age-laws-what-changes-on-january-1-2027/) make apps ask the store for an age range. No exception for apps without accounts was found.
Simplest: publish in Europe first and look again before adding the United States.

## What it costs, and what only the owner can do

| | Apple | Google |
| --- | --- | --- |
| Fee | [99 USD a year](https://developer.apple.com/programs/enroll/). Stop paying and the app leaves the store | 25 USD, once (second-hand; the official page only says one-time) |
| Shown in the store | [legal name](https://developer.apple.com/programs/enroll/) | [legal name, country and developer e-mail](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en); full address only when the app earns money |
| Only the owner | account with two-factor sign-in, agreements, answers on trader and age | account, identity document, a real Android phone for verification, 12 testers |
| Mac needed? | No. GitHub's Mac runners built the trial. Signing needs a key from the account, kept as a secret on GitHub | No |
| Try before the store | TestFlight, needs the paid account | the APK file at once; or [internal testing](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en) for up to 100 people |

GitHub's Mac runners are free for public repositories. The code of an app can stay public; keys never go in the repository.

## The trial

Code: `docs/reference/app-trial/`. The six finished games, built from their `main` of 2026-12-26 without any change, in one folder with a plain start page, in a shell for iOS (one Swift file) and one for Android (one Java file).
Built and run on GitHub's machines: simulators and emulators, not real devices.

| | iPad, iOS 26 | Android 16 (WebView 133) | Android 14 (WebView 113) | Android 11 (WebView 83, never updated) |
| --- | --- | --- | --- | --- |
| The six games start | all | all | five; Pocket Forts still showed its loading picture after 18 seconds, at 1 to 4 frames per second | none: each shows its own "needs an update" page |
| Errors in the page | none | none | none | the old WebView cannot read the code |
| Every game twice, one after the other, without closing the app | works, no slower at the end | works | works | - |
| Web storage wiped: is the save back? | yes | yes | yes | yes, with a test value; no game ran |
| `speechSynthesis` | yes, 68 voices | **missing** | **missing** | **missing** |
| Native voice of the device for Dutch, as the device itself says | - | yes | yes | yes |
| Service worker | not offered | offered; the trial has none, and the games ran without | the same | the same |
| Counts as a secure context | yes | yes | yes | yes |

**iPhone (iOS 26).** The same as the iPad: all six games start, every game twice in one go works, no errors, the save is back after wiping, 68 voices. In an earlier run on a very slow test machine
Pip's Penguins still showed its loading picture after 16 seconds; in the longer run it was there in under 4, so that was the machine.

- **Size.** The six games are 12 MB as files, 4.4 MB zipped, without source maps, launch images, screenshots and the worker.
- **Frames per second say nothing here.** The emulators draw on the processor (3 to 9 frames per second on Android), the iPad simulator uses the graphics chip of a Mac (up to 60).
- **Switching.** Each game as a page of its own is enough. After twelve pages nothing was slower and no WebGL context was refused.
- **Old WebView.** The page of the games says "your browser needs an update" and names Chrome 111. In the app it must say what to do there: update "Android System WebView" in the Play Store.
- **The Android back button** needs the newer `OnBackInvokedCallback` when the app targets Android 16; the old way in the trial is ignored there.
- **Android 16 shows its own explanation** the first time an app hides the system bars. Expected, once per install.
- **No Mac was used**, and iOS 15 is the lowest version in the build. It did not run on iOS 15: there is no simulator for it.

## What the engine must allow for

1. What differs between web and app sits behind small modules, chosen when building. The app build does not **contain** the service worker, install steps, Sentry or support link.
2. Saves stay synchronous. The shell fills the storage before the game starts and copies every write.
3. Reading aloud behind an interface that the shell can fill.
4. Every path relative, every file local.
5. The Android WebView offers service workers and the iPhone does not. The app needs none, so the app build must not register one. (Both shells count as a secure context; that worry from before the trial is gone.)
6. A text for a device that is too old that fits an app. (An optional way "home" to a shared start screen is not needed, now that each game is an app.)
7. A build has one entry that the app can include: the `dist` folder without source maps, launch images, screenshots and the worker (`docs/reference/app-trial/assemble.mjs` does this today).

## Order of work

1. The engine work goes on as planned; nothing waits for the app.
2. After the platform package (D1, built: `platform/shell.js`, export condition `app`, [`../how-to.md`](../how-to.md)): one shared shell for each system, what a game adds to it, and a workflow that builds both. First result: an APK of one game to try on a phone.
3. The owner chooses which game goes first and opens the Google account. Closed test with 12 people.
4. The Apple account, TestFlight on a real iPhone and an old iPad, then the App Store.
5. The other games, one after the other.

## Not checked

- No real phone or tablet. Speed, sound and touch on a device are unknown.
- No store has looked at it. Apple judges 4.2 case by case; blogs report refusals for wrapped websites, none that was found is about a game whose files are in the app.
- Whether Google asks the 12 testers again for a second app.
