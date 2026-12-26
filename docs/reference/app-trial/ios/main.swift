import UIKit
import WebKit

/// Serves the games from the app itself, under pip://app/. Nothing goes over the network.
final class Files: NSObject, WKURLSchemeHandler {
  let types = ["html": "text/html", "js": "text/javascript", "css": "text/css", "svg": "image/svg+xml",
               "png": "image/png", "woff2": "font/woff2", "txt": "text/plain"]
  func webView(_ view: WKWebView, start task: WKURLSchemeTask) {
    let url = task.request.url!
    let root = Bundle.main.resourceURL!.appendingPathComponent("www").standardizedFileURL
    let file = root.appendingPathComponent(url.path).standardizedFileURL
    guard file.path.hasPrefix(root.path), let data = try? Data(contentsOf: file) else {
      task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: [:])!)
      task.didFinish(); NSLog("PIP missing \(url.path)"); return
    }
    let headers = ["Content-Type": types[file.pathExtension] ?? "application/octet-stream", "Content-Length": "\(data.count)"]
    task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!)
    task.didReceive(data); task.didFinish()
  }
  func webView(_ view: WKWebView, stop task: WKURLSchemeTask) {}
}

final class Screen: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
  var web: WKWebView!
  let saves = UserDefaults.standard

  override func viewDidLoad() {
    super.viewDidLoad()
    let setup = WKWebViewConfiguration()
    setup.setURLSchemeHandler(Files(), forURLScheme: "pip")
    setup.mediaTypesRequiringUserActionForPlayback = []
    let user = setup.userContentController
    user.add(self, name: "pip")
    let kept = saves.dictionary(forKey: "saves") as? [String: String] ?? [:]
    let json = String(data: try! JSONSerialization.data(withJSONObject: kept), encoding: .utf8)!
    // The native copy fills what the web storage lost, before the game starts, and follows every write.
    let mirror = """
      (function (kept) {
        window.report = function (t) { webkit.messageHandlers.pip.postMessage({ report: t }); };
        var put = Storage.prototype.setItem;
        for (var k in kept) if (localStorage.getItem(k) === null) { put.call(localStorage, k, kept[k]); window.report('restored ' + k); }
        Storage.prototype.setItem = function (k, v) { put.call(this, k, v); if (this === localStorage) webkit.messageHandlers.pip.postMessage({ key: k, value: String(v) }); };
      })(\(json));
      """
    let probe = (try? String(contentsOf: Bundle.main.url(forResource: "probe", withExtension: "js")!)) ?? ""
    for source in [mirror, probe] {
      user.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }
    web = WKWebView(frame: view.bounds, configuration: setup)
    web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    web.scrollView.contentInsetAdjustmentBehavior = .never
    web.scrollView.isScrollEnabled = false
    web.navigationDelegate = self
    view.addSubview(web)
    let page = ProcessInfo.processInfo.environment["PIP_PAGE"] ?? "index.html"
    let open = { _ = self.web.load(URLRequest(url: URL(string: "pip://app/" + page)!)) }
    if ProcessInfo.processInfo.environment["PIP_WIPE"] == nil { return open() }
    // As when the system takes back the web storage: only the native copy is left.
    WKWebsiteDataStore.default().removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(), modifiedSince: .distantPast) { NSLog("PIP wiped"); open() }
  }

  func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
    guard let body = message.body as? [String: String] else { return }
    if let text = body["report"] { NSLog("%@", "PIP " + text) }
    if let key = body["key"], let value = body["value"] {
      var kept = saves.dictionary(forKey: "saves") as? [String: String] ?? [:]
      kept[key] = value; saves.set(kept, forKey: "saves")
    }
  }

  /// The game never leaves the app.
  func webView(_ v: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
    decisionHandler(action.request.url?.scheme == "pip" ? .allow : .cancel)
  }
  func webViewWebContentProcessDidTerminate(_ v: WKWebView) { NSLog("PIP the page was stopped by the system"); v.reload() }
  override var prefersStatusBarHidden: Bool { true }
  override var prefersHomeIndicatorAutoHidden: Bool { true }
}

final class App: UIResponder, UIApplicationDelegate {
  var window: UIWindow?
  func application(_ a: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
    window = UIWindow(frame: UIScreen.main.bounds)
    window!.rootViewController = Screen()
    window!.makeKeyAndVisible()
    return true
  }
}

UIApplicationMain(CommandLine.argc, CommandLine.unsafeArgv, nil, NSStringFromClass(App.self))
